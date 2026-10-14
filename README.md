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
│   ├── index.html                # Semantic HTML layout organized by component
│   ├── css/
│   │   ├── main.css              # Master stylesheet bundle importing all components
│   │   ├── variables.css         # Design tokens, color palette, z-indexes, transitions
│   │   ├── base.css              # Global resets, typography, canvas positioning, scroll reveals
│   │   └── components/
│   │       ├── header.css        # Glassmorphic navigation header
│   │       ├── hero.css          # Hero typography, chrome gradients, rise keyframes
│   │       ├── panels.css        # Feature panels (Efficiency, Clear Case)
│   │       ├── macropad3d.css    # 3D interactive hardware showcase viewport
│   │       ├── specs.css         # Technical specifications grid
│   │       ├── cta.css           # Call-to-action & allocation reservation
│   │       ├── modal.css         # Pre-order checkout modal & finish picker
│   │       ├── toast.css         # Dynamic notification toasts
│   │       └── footer.css        # Footer and newsletter subscription input
│   └── js/
│       ├── main.js               # Frontend entry point orchestrating all modules
│       ├── api.js                # API service communicating with backend endpoints
│       └── components/
│           ├── webgl-background.js    # Domain-warped chrome ripples WebGL shader
│           ├── macropad3d.js          # Interactive 3D macrokeypad hardware model
│           ├── scroll-effects.js      # Reading progress bar & scroll reveals
│           └── preorder-modal.js      # Interactive checkout modal & order flow
│
└── backend/                      # Python Flask Backend
    ├── app.py                    # Flask server application factory & static asset routing
    ├── database.py               # SQLite database models & query handlers
    ├── requirements.txt          # Python dependencies (Flask)
    ├── routes/
    │   ├── __init__.py
    │   └── api.py                # RESTful endpoints (/api/preorders, /api/product, etc.)
    └── templates/                # Jinja2 component templates
        ├── base.html
        ├── index.html
        └── components/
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
- **Pre-orders List**: `http://localhost:5001/api/preorders`

*(Note: Port 5001 is used by default to prevent conflicts with macOS AirPlay).*

---

## 🔌 Backend REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health status |
| `GET` | `/api/product` | Product specifications, hardware component breakdown |
| `POST` | `/api/preorders` | Create a new pre-order allocation reservation |
| `GET` | `/api/preorders` | List recorded pre-orders |
| `GET` | `/api/preorders/<ref>` | Fetch single order by reference (e.g. `MCR-XXXXXX`) |
| `POST` | `/api/newsletter` | Join early access engineering log |
