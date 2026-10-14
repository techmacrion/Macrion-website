"""
Macrion Database Module
Handles SQLite persistence for pre-orders and newsletter subscribers.
"""

import os
import sqlite3
import uuid
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "data", "macrion.db")


def get_connection():
    """Returns a connection to the SQLite database with dictionary rows."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    """Initializes tables in the SQLite database if they do not exist."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    with get_connection() as conn:
        cursor = conn.cursor()
        
        # Pre-orders table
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
        
        # Newsletter / Waitlist subscribers table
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
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("""
            INSERT INTO preorders (order_ref, full_name, email, finish, shipping_address, total_amount)
            VALUES (?, ?, ?, ?, ?, ?)
        """, (order_ref, full_name.strip(), email.strip().lower(), finish.strip(), shipping_address.strip(), total_amount))
        conn.commit()
        order_id = cursor.lastrowid
        
    return get_preorder_by_ref(order_ref)


def get_preorders():
    """Returns all pre-orders ordered by creation date desc."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM preorders ORDER BY created_at DESC")
        rows = cursor.fetchall()
        return [dict(row) for row in rows]


def get_preorder_by_ref(order_ref: str):
    """Retrieves an order by reference code."""
    with get_connection() as conn:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM preorders WHERE order_ref = ?", (order_ref,))
        row = cursor.fetchone()
        return dict(row) if row else None


def add_subscriber(email: str):
    """Adds an email to the subscribers table. Returns True if added, False if duplicate."""
    email = email.strip().lower()
    with get_connection() as conn:
        cursor = conn.cursor()
        try:
            cursor.execute("INSERT INTO subscribers (email) VALUES (?)", (email,))
            conn.commit()
            return True, "Subscribed successfully"
        except sqlite3.IntegrityError:
            return True, "Already subscribed"
