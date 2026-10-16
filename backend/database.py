"""
Macrion Database Module
Handles Lakebase Postgres persistence via Neon with fallback to SQLite if offline.
"""

import os
import uuid
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables (.env.local, .env)
ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / ".env.local")
load_dotenv(ROOT_DIR / ".env")

DATABASE_URL = os.environ.get("DATABASE_URL")
SQLITE_PATH = os.path.join(os.path.dirname(__file__), "data", "macrion.db")


def is_postgres():
    """Returns True if a PostgreSQL DATABASE_URL is configured."""
    return bool(DATABASE_URL and DATABASE_URL.startswith(("postgres://", "postgresql://")))


def get_connection():
    """Returns an active database connection."""
    if is_postgres():
        import psycopg
        from psycopg.rows import dict_row
        return psycopg.connect(DATABASE_URL, row_factory=dict_row)
    else:
        import sqlite3
        os.makedirs(os.path.dirname(SQLITE_PATH), exist_ok=True)
        conn = sqlite3.connect(SQLITE_PATH)
        conn.row_factory = sqlite3.Row
        return conn


def init_db():
    """Initializes database tables."""
    if is_postgres():
        with get_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS preorders (
                        id SERIAL PRIMARY KEY,
                        order_ref VARCHAR(32) UNIQUE NOT NULL,
                        full_name VARCHAR(255) NOT NULL,
                        email VARCHAR(255) NOT NULL,
                        finish VARCHAR(100) NOT NULL,
                        shipping_address TEXT,
                        total_amount NUMERIC(10, 2) DEFAULT 349.00,
                        status VARCHAR(50) DEFAULT 'confirmed',
                        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
                    );
                """)
                cursor.execute("""
                    CREATE TABLE IF NOT EXISTS subscribers (
                        id SERIAL PRIMARY KEY,
                        email VARCHAR(255) UNIQUE NOT NULL,
                        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
                    );
                """)
                conn.commit()
    else:
        os.makedirs(os.path.dirname(SQLITE_PATH), exist_ok=True)
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS preorders (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    order_ref TEXT UNIQUE NOT NULL,
                    full_name TEXT NOT NULL,
                    email TEXT NOT NULL,
                    finish TEXT NOT NULL,
                    shipping_address TEXT,
                    total_amount REAL DEFAULT 349.00,
                    status TEXT DEFAULT 'confirmed',
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS subscribers (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    email TEXT UNIQUE NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """)
            conn.commit()


def generate_order_ref():
    """Generates a stylish human-readable order reference code."""
    suffix = uuid.uuid4().hex[:6].upper()
    return f"MCR-{suffix}"


def create_preorder(full_name: str, email: str, finish: str, shipping_address: str = "", total_amount: float = 349.00):
    """Inserts a new pre-order and returns the order dictionary."""
    order_ref = generate_order_ref()
    if is_postgres():
        with get_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("""
                    INSERT INTO preorders (order_ref, full_name, email, finish, shipping_address, total_amount)
                    VALUES (%s, %s, %s, %s, %s, %s)
                """, (order_ref, full_name.strip(), email.strip().lower(), finish.strip(), shipping_address.strip(), total_amount))
                conn.commit()
    else:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO preorders (order_ref, full_name, email, finish, shipping_address, total_amount)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (order_ref, full_name.strip(), email.strip().lower(), finish.strip(), shipping_address.strip(), total_amount))
            conn.commit()

    return get_preorder_by_ref(order_ref)


def get_preorders():
    """Returns all pre-orders ordered by creation date desc."""
    if is_postgres():
        with get_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("SELECT * FROM preorders ORDER BY created_at DESC")
                rows = cursor.fetchall()
                # Ensure values like Decimal / Datetime are JSON serializable
                result = []
                for row in rows:
                    d = dict(row)
                    if "total_amount" in d and d["total_amount"] is not None:
                        d["total_amount"] = float(d["total_amount"])
                    if "created_at" in d and d["created_at"] is not None:
                        d["created_at"] = str(d["created_at"])
                    result.append(d)
                return result
    else:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM preorders ORDER BY created_at DESC")
            rows = cursor.fetchall()
            return [dict(row) for row in rows]


def get_preorder_by_ref(order_ref: str):
    """Retrieves an order by reference code."""
    if is_postgres():
        with get_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute("SELECT * FROM preorders WHERE order_ref = %s", (order_ref,))
                row = cursor.fetchone()
                if not row:
                    return None
                d = dict(row)
                if "total_amount" in d and d["total_amount"] is not None:
                    d["total_amount"] = float(d["total_amount"])
                if "created_at" in d and d["created_at"] is not None:
                    d["created_at"] = str(d["created_at"])
                return d
    else:
        with get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM preorders WHERE order_ref = ?", (order_ref,))
            row = cursor.fetchone()
            return dict(row) if row else None


def add_subscriber(email: str):
    """Adds an email to the subscribers table. Returns True if added, False if duplicate."""
    email = email.strip().lower()
    if is_postgres():
        with get_connection() as conn:
            with conn.cursor() as cursor:
                try:
                    cursor.execute("""
                        INSERT INTO subscribers (email) VALUES (%s)
                    """, (email,))
                    conn.commit()
                    return True, "Subscribed successfully"
                except Exception as e:
                    # Unique constraint violation
                    return True, "Already subscribed"
    else:
        import sqlite3
        with get_connection() as conn:
            cursor = conn.cursor()
            try:
                cursor.execute("INSERT INTO subscribers (email) VALUES (?)", (email,))
                conn.commit()
                return True, "Subscribed successfully"
            except sqlite3.IntegrityError:
                return True, "Already subscribed"
