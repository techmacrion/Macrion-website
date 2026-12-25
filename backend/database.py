"""
Macrion Database Module
Stores orders and subscribers in Postgres (Neon) when DATABASE_URL is set,
otherwise in a local SQLite file.
"""

import os
import uuid
from contextlib import closing
from datetime import datetime, timezone
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables (.env.local, .env)
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env.local")
load_dotenv(ROOT_DIR / ".env")

DATABASE_URL = os.environ.get("DATABASE_URL")
SQLITE_PATH = os.path.join(os.path.dirname(__file__), "data", "macrion.db")

# Columns added after the first release. They are nullable or have defaults, so
# upgrading an existing table never touches the data already in it. Orders taken
# before this change were priced in USD, hence the currency default.
ADDED_PREORDER_COLUMNS = [
    ("phone", "VARCHAR(15)"),
    ("address_line1", "VARCHAR(255)"),
    ("address_line2", "VARCHAR(255)"),
    ("landmark", "VARCHAR(255)"),
    ("city", "VARCHAR(100)"),
    ("state", "VARCHAR(100)"),
    ("pincode", "VARCHAR(6)"),
    ("quantity", "INTEGER DEFAULT 1"),
    ("unit_price", "NUMERIC(10, 2)"),
    ("currency", "VARCHAR(3) DEFAULT 'USD'"),
]


def is_postgres():
    """Returns True if a PostgreSQL DATABASE_URL is configured."""
    return bool(DATABASE_URL and DATABASE_URL.startswith(("postgres://", "postgresql://")))


def get_connection():
    """Returns an active database connection."""
    if is_postgres():
        import psycopg
        from psycopg.rows import dict_row
        return psycopg.connect(DATABASE_URL, row_factory=dict_row)

    import sqlite3
    os.makedirs(os.path.dirname(SQLITE_PATH), exist_ok=True)
    conn = sqlite3.connect(SQLITE_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _run(sql, params=(), fetch=False):
    """Runs one statement, written with ? placeholders, on either database."""
    if is_postgres():
        sql = sql.replace("?", "%s")
    with closing(get_connection()) as conn:
        cursor = conn.cursor()
        cursor.execute(sql, params)
        rows = [dict(row) for row in cursor.fetchall()] if fetch else None
        conn.commit()
        return rows


def init_db():
    """Creates the tables, and adds any missing columns to an older database."""
    pg = is_postgres()
    id_type = "SERIAL PRIMARY KEY" if pg else "INTEGER PRIMARY KEY AUTOINCREMENT"
    time_type = "TIMESTAMPTZ" if pg else "TIMESTAMP"

    _run(f"""
        CREATE TABLE IF NOT EXISTS preorders (
            id {id_type},
            order_ref VARCHAR(32) UNIQUE NOT NULL,
            full_name VARCHAR(255) NOT NULL,
            email VARCHAR(255) NOT NULL,
            finish VARCHAR(100) NOT NULL,
            shipping_address TEXT,
            total_amount NUMERIC(10, 2),
            status VARCHAR(50) DEFAULT 'confirmed',
            created_at {time_type} DEFAULT CURRENT_TIMESTAMP
        )
    """)
    _run(f"""
        CREATE TABLE IF NOT EXISTS subscribers (
            id {id_type},
            email VARCHAR(255) UNIQUE NOT NULL,
            created_at {time_type} DEFAULT CURRENT_TIMESTAMP
        )
    """)

    if pg:
        for name, column_type in ADDED_PREORDER_COLUMNS:
            _run(f"ALTER TABLE preorders ADD COLUMN IF NOT EXISTS {name} {column_type}")
    else:
        existing = {row["name"] for row in _run("PRAGMA table_info(preorders)", fetch=True)}
        for name, column_type in ADDED_PREORDER_COLUMNS:
            if name not in existing:
                _run(f"ALTER TABLE preorders ADD COLUMN {name} {column_type}")


def _serialize(row):
    """Makes a preorders row JSON-friendly: float amounts, ISO 8601 UTC time."""
    for key in ("total_amount", "unit_price"):
        if row.get(key) is not None:
            row[key] = float(row[key])
    created = row.get("created_at")
    if isinstance(created, str):  # SQLite stores UTC text
        created = datetime.fromisoformat(created).replace(tzinfo=timezone.utc)
    if created is not None:
        row["created_at"] = created.astimezone(timezone.utc).isoformat()
    return row


def create_preorder(order):
    """Saves a validated order (column -> value) and returns the stored row."""
    order = {**order, "order_ref": f"MCR-{uuid.uuid4().hex[:8].upper()}"}
    columns = ", ".join(order)
    marks = ", ".join("?" for _ in order)
    _run(f"INSERT INTO preorders ({columns}) VALUES ({marks})", tuple(order.values()))
    return get_preorder_by_ref(order["order_ref"])


def get_preorders():
    """Returns all orders, newest first."""
    rows = _run("SELECT * FROM preorders ORDER BY created_at DESC, id DESC", fetch=True)
    return [_serialize(row) for row in rows]


def get_preorder_by_ref(order_ref: str):
    """Retrieves an order by reference code."""
    rows = _run("SELECT * FROM preorders WHERE order_ref = ?", (order_ref,), fetch=True)
    return _serialize(rows[0]) if rows else None


def set_order_status(order_ref: str, status: str):
    """Changes an order's status. Returns the order, or None if there is no such order."""
    _run("UPDATE preorders SET status = ? WHERE order_ref = ?", (status, order_ref))
    return get_preorder_by_ref(order_ref)


def get_subscribers():
    """Returns newsletter emails, newest first."""
    return [row["email"] for row in _run("SELECT email FROM subscribers ORDER BY id DESC", fetch=True)]


def add_subscriber(email: str):
    """Adds an email to the newsletter. Subscribing twice is not an error."""
    _run("INSERT INTO subscribers (email) VALUES (?) ON CONFLICT (email) DO NOTHING",
         (email.strip().lower(),))
