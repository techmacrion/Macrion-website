"""
Macrion API Routes
Provides RESTful endpoints for product info, pre-orders, and newsletters.
"""

from flask import Blueprint, jsonify, request
import re
from ..database import create_preorder, get_preorders, get_preorder_by_ref, add_subscriber

api_bp = Blueprint("api", __name__, url_prefix="/api")

# Static Product Information
PRODUCT_DATA = {
    "name": "Macrion",
    "category": "macrokeypad",
    "tagline": "WORKFLOW.REINVENTED();",
    "price": 349.00,
    "currency": "USD",
    "currency_symbol": "$",
    "status": "preorder",
    "estimated_shipping": "Winter 2026",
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


def is_valid_email(email: str) -> bool:
    """Basic regex validation for emails."""
    pattern = r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
    return bool(re.match(pattern, email.strip()))


@api_bp.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint."""
    return jsonify({
        "status": "healthy",
        "service": "Macrion Audio API",
        "version": "1.0.0"
    }), 200


@api_bp.route("/product", methods=["GET"])
def get_product():
    """Returns product details, specs, and color finishes."""
    return jsonify({
        "success": True,
        "data": PRODUCT_DATA
    }), 200



@api_bp.route("/preorders", methods=["POST"])
def submit_preorder():
    """Receives and processes a pre-order request."""
    payload = request.get_json(silent=True) or {}
    
    full_name = payload.get("full_name", "").strip()
    email = payload.get("email", "").strip()
    finish = payload.get("finish", "Mint Steel").strip()
    shipping_address = payload.get("shipping_address", "").strip()
    
    # Validation
    errors = []
    if not full_name:
        errors.append("Full name is required.")
    if not email or not is_valid_email(email):
        errors.append("A valid email address is required.")
    finish = payload.get("finish", "Standard").strip() or "Standard"

    if errors:
        return jsonify({
            "success": False,
            "errors": errors
        }), 400
        
    try:
        order = create_preorder(
            full_name=full_name,
            email=email,
            finish=finish,
            shipping_address=shipping_address,
            total_amount=PRODUCT_DATA["price"]
        )
        return jsonify({
            "success": True,
            "message": "Pre-order confirmed! Welcome to the vanguard of Macrion.",
            "order": order
        }), 201
    except Exception as e:
        return jsonify({
            "success": False,
            "error": "Failed to record pre-order. Please try again."
        }), 500


@api_bp.route("/preorders", methods=["GET"])
def list_preorders():
    """Lists pre-orders (internal/admin)."""
    orders = get_preorders()
    return jsonify({
        "success": True,
        "count": len(orders),
        "orders": orders
    }), 200


@api_bp.route("/preorders/<order_ref>", methods=["GET"])
def get_order(order_ref: str):
    """Retrieves single pre-order by reference code."""
    order = get_preorder_by_ref(order_ref.upper())
    if not order:
        return jsonify({
            "success": False,
            "error": "Order not found"
        }), 404
    return jsonify({
        "success": True,
        "order": order
    }), 200


@api_bp.route("/newsletter", methods=["POST"])
def subscribe_newsletter():
    """Subscribes an email to the waitlist/newsletter."""
    payload = request.get_json(silent=True) or {}
    email = payload.get("email", "").strip()
    
    if not email or not is_valid_email(email):
        return jsonify({
            "success": False,
            "error": "Please enter a valid email address."
        }), 400
        
    success, msg = add_subscriber(email)
    return jsonify({
        "success": success,
        "message": msg
    }), 200
