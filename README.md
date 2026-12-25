# Macrion — Macrokeypad Platform

High-performance macrokeypad platform engineered for workflow efficiency, instantaneous macro execution, and tactile precision. Features a crystal-clear case that provides an uninhibited view of the internal architecture, real-time 3D interactive hardware disassembly, and a Flask REST API backend.

---

## 📁 Project Structure

```
Macrion Website/
├── run_server.py                 # Root launcher script (starts fullstack server on port 5001)
├── index.html                    # Root web entrypoint
├── README.md                     # Technical and developer documentation
│
├── frontend/                     # Client-side web application
│   ├── index.html                # Homepage
│   ├── order.html                # Checkout, confirmation and order tracking
│   ├── admin.html                # Orders for the shop owner, behind ADMIN_TOKEN
│   ├── css/
│   │   ├── main.css              # Master stylesheet bundle importing all components
│   │   ├── variables.css         # Design tokens, color palette, z-indexes, transitions
│   │   ├── base.css              # Global resets, typography, canvas positioning, scroll reveals
│   │   └── components/
│   │       ├── header.css        # Glassmorphic navigation header
│   │       ├── hero.css          # Hero typography, chrome gradients, rise keyframes
│   │       ├── panels.css        # Feature panels (Efficiency, Clear Case)
│   │       ├── roles.css         # "Who it's for" picker
│   │       ├── macropad3d.css    # 3D interactive hardware showcase viewport
│   │       ├── specs.css         # Technical specifications grid
│   │       ├── cta.css           # Call-to-action & allocation reservation
│   │       ├── forms.css         # Form controls and summary rows (order and admin pages)
│   │       ├── order.css         # Order page layout
│   │       ├── admin.css         # Admin page
│   │       ├── toast.css         # Dynamic notification toasts
│   │       └── footer.css        # Footer and newsletter subscription input
│   └── js/
│       ├── main.js               # Homepage entry point and its single animation loop
│       ├── order.js              # Order page logic
│       ├── admin.js              # Admin page logic
│       ├── api.js                # API service communicating with backend endpoints
│       └── components/
│           ├── webgl-background.js    # Domain-warped chrome ripples WebGL shader
│           ├── macropad3d.js          # Interactive 3D macrokeypad hardware model
│           ├── scroll-effects.js      # Reading progress bar & scroll reveals
│           └── ui.js                  # Toasts, rupee formatting, newsletter form
│
└── backend/                      # Python Flask Backend
    ├── app.py                    # Flask server application factory & static asset routing
    ├── database.py               # Postgres (Neon) or SQLite storage
    ├── india.py                  # States, mobile numbers and PIN code lookup
    ├── requirements.txt          # Python dependencies (Flask)
    └── routes/
        ├── __init__.py
        └── api.py                # RESTful endpoints (/api/preorders, /api/product, etc.)
```

---

## 🚀 How to Run

### Fullstack Server (Frontend + Backend API)
Run the launcher script from the root directory:

```bash
python3 run_server.py
```

Then open your browser at:
👉 **`http://localhost:5001`**

- **Frontend Application**: `http://localhost:5001/`
- **Health Check**: `http://localhost:5001/api/health`
- **Product Information**: `http://localhost:5001/api/product`
- **Order page**: `http://localhost:5001/order`
- **Admin page**: `http://localhost:5001/admin`

*(Note: Port 5001 is used by default to prevent conflicts with macOS AirPlay).*

### Settings (environment variables or `.env.local`)

| Name | Purpose |
|---|---|
| `DATABASE_URL` | Postgres connection. Without it, orders go to `backend/data/macrion.db` |
| `ADMIN_TOKEN` | Password for the admin page, at least 12 characters. Until it is set, nobody can log in |
| `HOST` | `127.0.0.1` by default. Use `0.0.0.0` to reach the site from other devices |
| `FLASK_DEBUG` | `1` turns on auto-reload and the debugger, for local work only |

The price, GST rate, delivery fee and quantity limit are in `PRODUCT_DATA` in `backend/routes/api.py`.

### Software download

Put the installer (`.exe`, `.msi`, `.dmg`, `.pkg`, `.deb`, `.AppImage` or `.zip`) in `frontend/downloads/`. The homepage offers the newest file for each platform, and says "Download coming soon" while the folder is empty. Anyone can download what is in there.

---

## 🔌 Backend REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health status |
| `GET` | `/api/product` | Product specifications, hardware component breakdown |
| `GET` | `/api/pincode/<pin>` | City and state for a PIN code (India Post data) |
| `POST` | `/api/preorders` | Place an order |
| `POST` | `/api/orders/track` | Find an order by `order_ref` plus `contact` (its email or mobile) |
| `GET` | `/api/preorders` | List orders. Needs `Authorization: Bearer <ADMIN_TOKEN>` |
| `GET` | `/api/preorders/<ref>` | One full order. Needs the same header |
| `PATCH` | `/api/preorders/<ref>` | Set `status`: confirmed, paid, shipped, delivered or cancelled. Needs the same header |
| `GET` | `/api/newsletter` | List newsletter emails. Needs the same header |
| `POST` | `/api/newsletter` | Join early access engineering log |
