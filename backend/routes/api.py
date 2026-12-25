"""
Macrion API Routes
Product info, orders, order tracking, PIN code lookup and the newsletter.
"""

import hmac
import os
import re
import time
from pathlib import Path
from urllib.parse import unquote

from flask import Blueprint, current_app, jsonify, request

from ..database import (
    add_subscriber, create_preorder, get_preorder_by_ref, get_preorders, get_subscribers, set_order_status,
)
from ..india import STATES, is_valid_pincode, lookup_pincode, normalize_mobile

api_bp = Blueprint("api", __name__, url_prefix="/api")

# Product information, in rupees. "price" is for one unit and includes GST.
# Every price on the site is read from here. (The prices written in the
# HTML only show until this loads, so keep them in step.)
PRODUCT_DATA = {
    "name": "Macrion",
    "category": "macrokeypad",
    "tagline": "WORKFLOW.REINVENTED();",
    "price": 5000,
    "gst_rate": 18,
    "currency": "INR",
    "currency_symbol": "₹",
    "max_quantity": 5,
    "shipping_fee": 0,
    "status": "preorder",
    "states": STATES,
    "specs": [
        {"metric": "1000Hz", "label": "Sub-millisecond polling", "detail": "Ultra-fast dual-core engine"},
        {"metric": "6+1",    "label": "Tactile keys + rotary dial", "detail": "Outemu Lemon v3 silent tactile switches + EC11 rotary encoder"},
        {"metric": "RGB",    "label": "Per-key WS2812B",  "detail": "WS2812B-2020 addressable RGB LEDs on every key"},
        {"metric": "1 ms",   "label": "Zero-latency workflow", "detail": "Proprietary real-time macrokeypad architecture"}
    ],
    "components": [
        {"id": "mcu",      "name": "High-Speed Dual-Core MCU"},
        {"id": "ec11",     "name": "EC11 Rotary Encoder"},
        {"id": "ws2812",   "name": "WS2812B-2020 RGB LEDs"},
        {"id": "r1k",      "name": "1kΩ 1206 SMD Resistor"},
        {"id": "r10k",     "name": "10kΩ 1206 SMD Resistor"},
        {"id": "mlcc104",  "name": "104 MLCC SMD Capacitor"},
        {"id": "switch",   "name": "Outemu Lemon v3 Silent Tactile"},
        {"id": "keycap",   "name": "Mahjong MX Keycaps"},
        {"id": "hotswap",  "name": "Jerrzi MX Hotswap Sockets"},
        {"id": "diode",    "name": "1N5819WS Schottky Diode"}
    ]
}

# To publish the software, put its installer in frontend/downloads. The newest
# file for each platform is offered on the site; no code change is needed.
SOFTWARE_DIR = Path(__file__).resolve().parents[2] / "frontend" / "downloads"
SOFTWARE_PLATFORMS = {
    ".exe": "Windows", ".msi": "Windows", ".dmg": "Mac", ".pkg": "Mac",
    ".deb": "Linux", ".appimage": "Linux", ".zip": "",
}

ORDER_STATUSES = ("confirmed", "paid", "shipped", "delivered", "cancelled")
MIN_ADMIN_TOKEN = 12

# What a customer may see about their own order.
PUBLIC_ORDER_FIELDS = (
    "order_ref", "full_name", "email", "phone", "shipping_address", "pincode",
    "quantity", "unit_price", "total_amount", "currency", "status", "created_at",
)


def is_valid_email(email: str) -> bool:
    """Basic shape check for emails."""
    return len(email) <= 254 and bool(re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email))


def read_payload() -> dict:
    payload = request.get_json(silent=True)
    return payload if isinstance(payload, dict) else {}


def text(payload: dict, key: str) -> str:
    """A payload value as single-spaced text; anything but a string counts as empty."""
    value = payload.get(key)
    return " ".join(value.split()) if isinstance(value, str) else ""


def public_order(order: dict) -> dict:
    return {key: order.get(key) for key in PUBLIC_ORDER_FIELDS}


# ponytail: counted in memory per address, so it resets on restart and each server
# process counts alone. Use a shared store if the site ever runs on several.
_failed_logins = {}


def admin_error():
    """Returns an error response unless the request carries the admin password."""
    token = os.environ.get("ADMIN_TOKEN", "")
    if len(token) < MIN_ADMIN_TOKEN:
        return jsonify({"success": False, "error": "The admin page is off. Set ADMIN_TOKEN "
                        f"(at least {MIN_ADMIN_TOKEN} characters) in .env.local and restart the server."}), 403
    now, address = time.monotonic(), request.remote_addr
    failures = [t for t in _failed_logins.get(address, []) if now - t < 300]
    if len(failures) >= 10:
        return jsonify({"success": False, "error": "Too many wrong passwords. Try again in 5 minutes."}), 429
    sent = request.headers.get("Authorization", "").removeprefix("Bearer ")
    # The admin page URL-encodes the password, because headers can only hold plain letters
    if any(hmac.compare_digest(value.encode(), token.encode()) for value in (sent, unquote(sent))):
        _failed_logins.pop(address, None)
        return None
    if sent:
        _failed_logins[address] = failures + [now]
    return jsonify({"success": False, "error": "Wrong password."}), 403


def validate_order(payload: dict):
    """Returns (order columns, {field: message}) for a checkout payload."""
    errors = {}
    phone = normalize_mobile(text(payload, "phone"))
    order = {
        "full_name": text(payload, "full_name"),
        "email": text(payload, "email").lower(),
        "phone": phone,
        "address_line1": text(payload, "address_line1"),
        "address_line2": text(payload, "address_line2"),
        "landmark": text(payload, "landmark"),
        "city": text(payload, "city"),
        "state": text(payload, "state"),
        "pincode": text(payload, "pincode").replace(" ", ""),
        "quantity": payload.get("quantity", 1),
    }

    if len(order["full_name"]) < 2:
        errors["full_name"] = "Enter your full name."
    if not is_valid_email(order["email"]):
        errors["email"] = "Enter a valid email address."
    if not phone:
        errors["phone"] = "Enter a 10-digit Indian mobile number."
    if not is_valid_pincode(order["pincode"]):
        errors["pincode"] = "Enter a valid 6-digit PIN code."
    if len(order["address_line1"]) < 3:
        errors["address_line1"] = "Enter your flat, house number or building."
    if len(order["address_line2"]) < 3:
        errors["address_line2"] = "Enter your street, area or locality."
    if len(order["city"]) < 2:
        errors["city"] = "Enter your city or district."
    if order["state"] not in STATES:
        errors["state"] = "Choose your state or union territory."
    if type(order["quantity"]) is not int or not 1 <= order["quantity"] <= PRODUCT_DATA["max_quantity"]:
        errors["quantity"] = f"Choose between 1 and {PRODUCT_DATA['max_quantity']} units."

    for key, limit in (("full_name", 100), ("address_line1", 200), ("address_line2", 200),
                       ("landmark", 200), ("city", 100)):
        if len(order[key]) > limit:
            errors[key] = f"Keep this under {limit} characters."

    return order, errors


def software_files() -> list:
    """The newest installer for each platform, or an empty list."""
    newest = {}
    files = [f for f in SOFTWARE_DIR.glob("*") if f.is_file() and f.suffix.lower() in SOFTWARE_PLATFORMS]
    for file in sorted(files, key=lambda f: f.stat().st_mtime):
        platform = SOFTWARE_PLATFORMS[file.suffix.lower()]
        newest[platform] = {"platform": platform, "file": file.name, "size": file.stat().st_size}
    return list(newest.values())


@api_bp.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint."""
    return jsonify({"status": "healthy", "service": "Macrion API", "version": "1.1.0"}), 200


@api_bp.route("/product", methods=["GET"])
def get_product():
    """Returns product details, prices, specs and software downloads."""
    return jsonify({"success": True, "data": {**PRODUCT_DATA, "software": software_files()}}), 200


@api_bp.route("/pincode/<pincode>", methods=["GET"])
def get_pincode(pincode: str):
    """Returns the city and state for an Indian PIN code."""
    if not is_valid_pincode(pincode):
        return jsonify({"success": False, "error": "Enter a valid 6-digit PIN code."}), 400
    place = lookup_pincode(pincode)
    if place is None:
        return jsonify({"success": False, "error": "We couldn't find this PIN code."}), 404
    return jsonify({"success": True, "data": place}), 200


@api_bp.route("/preorders", methods=["POST"])
def submit_preorder():
    """Validates and stores an order. The price always comes from the server."""
    order, errors = validate_order(read_payload())
    if errors:
        return jsonify({"success": False, "errors": list(errors.values()), "field_errors": errors}), 400

    order["finish"] = "Standard"
    order["unit_price"] = PRODUCT_DATA["price"]
    order["total_amount"] = PRODUCT_DATA["price"] * order["quantity"] + PRODUCT_DATA["shipping_fee"]
    order["currency"] = PRODUCT_DATA["currency"]
    lines = [order["address_line1"], order["address_line2"]]
    if order["landmark"]:
        lines.append(f"Landmark: {order['landmark']}")
    lines.append(f"{order['city']}, {order['state']} {order['pincode']}")
    order["shipping_address"] = "\n".join(lines)

    try:
        saved = create_preorder(order)
    except Exception:
        current_app.logger.exception("Could not save order")
        return jsonify({"success": False, "error": "We couldn't save your order. Please try again."}), 500
    return jsonify({"success": True, "message": "Order confirmed.", "order": public_order(saved)}), 201


@api_bp.route("/orders/track", methods=["POST"])
def track_order():
    """Returns an order to someone who knows its reference and its email or mobile."""
    payload = read_payload()
    contact = text(payload, "contact").lower()
    order = get_preorder_by_ref(text(payload, "order_ref").upper())
    phone = normalize_mobile(contact)
    if not order or not contact or not (
        contact == order["email"].lower() or (phone and phone == order.get("phone"))
    ):
        return jsonify({"success": False, "error": "No order matches those details. Check both and try again."}), 404
    return jsonify({"success": True, "order": public_order(order)}), 200


@api_bp.route("/preorders", methods=["GET"])
def list_preorders():
    """Lists every order. Admin only: send Authorization: Bearer <ADMIN_TOKEN>."""
    if error := admin_error():
        return error
    orders = get_preorders()
    return jsonify({"success": True, "count": len(orders), "orders": orders}), 200


@api_bp.route("/preorders/<order_ref>", methods=["GET"])
def get_order(order_ref: str):
    """Returns one full order. Admin only."""
    if error := admin_error():
        return error
    order = get_preorder_by_ref(order_ref.upper())
    if not order:
        return jsonify({"success": False, "error": "Order not found"}), 404
    return jsonify({"success": True, "order": order}), 200


@api_bp.route("/preorders/<order_ref>", methods=["PATCH"])
def update_order(order_ref: str):
    """Changes an order's status, which the customer sees when tracking it. Admin only."""
    if error := admin_error():
        return error
    status = text(read_payload(), "status")
    if status not in ORDER_STATUSES:
        return jsonify({"success": False, "error": "Unknown status."}), 400
    order = set_order_status(order_ref.upper(), status)
    if not order:
        return jsonify({"success": False, "error": "Order not found"}), 404
    return jsonify({"success": True, "order": order}), 200


@api_bp.route("/newsletter", methods=["GET"])
def list_subscribers():
    """Lists newsletter emails. Admin only."""
    if error := admin_error():
        return error
    return jsonify({"success": True, "emails": get_subscribers()}), 200


@api_bp.route("/newsletter", methods=["POST"])
def subscribe_newsletter():
    """Subscribes an email to the newsletter."""
    email = text(read_payload(), "email")
    if not is_valid_email(email):
        return jsonify({"success": False, "error": "Please enter a valid email address."}), 400
    add_subscriber(email)
    return jsonify({"success": True, "message": "Subscribed successfully"}), 200
