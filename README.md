# SHEMS | Smart Home Energy Management System ⚡🏡

An AI-powered, modular backend and visualization platform designed for modern Smart City living. **SHEMS** helps homeowners monitor energy consumption, reduce costs via AI scheduling, and track their carbon footprint in real-time.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.11+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.109+-05998b.svg)

---

## ✨ Features

- **📊 Visual Dashboard (Sleek Dark Mode)**: High-end web interface using Chart.js to visualize 7-day energy trends.
- **🧠 AI Energy Scheduler**: Predictive scheduling that moves heavy appliance usage to off-peak hours to save money.
- **🏘️ Multi-Domain Architecture**: Modular design covering Auth, Billing, Grid Monitoring, Households, Sustainability, and Tariffs.
- **📑 Real-time Monitoring**: Track consumption per device (EV Chargers, HVAC, Refrigerator) and total household load.
- **💸 Smart Billing**: Automated spending alerts (80%, 100% caps) and usage summaries.
- **🌱 Carbon Score**: Dynamic sustainability grading (A+ to D) based on consumption patterns.

---

## 🚀 Quick Start (Lite/Demo Mode)

This repository is pre-configured for a **"Lite Run"**—allowing you to explore the full API and Dashboard locally using **SQLite** without needing complex external services like PostgreSQL or Redis.

### 1. Prerequisites
- Python 3.11 or higher
- Windows 10/11 (Environment tested on Windows)

### 2. Setup Environment
```powershell
# Create virtual environment
python -m venv venv

# Activate (Windows)
.\venv\Scripts\Activate.ps1

# Install requirements
pip install -e .[dev]
pip install aiosqlite  # Required for Async SQLite
```

### 3. Initialize Database & Demo Data
```powershell
# Create local SQLite database (shems.db)
python scripts\init_lite_db.py

# Seed demo data (7 days of history, demo user, devices)
python scripts\seed_demo_data.py
```

### 4. Run the Application
```powershell
uvicorn shems.main:app --reload
```

---

## 🖥️ Exploring the Project

### 📱 Visual Dashboard
Once the server is running, visit:
👉 **[http://localhost:8000](http://localhost:8000)**

**Demo Credentials:**
- **Email**: `demo@example.com`
- **Password**: `password123`

### 📄 Interactive API Documentation (Swagger)
To view the full list of available backend endpoints and test them directly:
👉 **[http://localhost:8000/docs](http://localhost:8000/docs)**

---

## 🛠️ Technology Stack

- **Backend**: Python 3.11+, FastAPI (Async)
- **Database**: SQLAlchemy 2.0 (SQLite for Lite mode, PostgreSQL for Production)
- **Security**: JWT Authentication, Argon2/Bcrypt password hashing
- **Frontend**: Vanilla HTML5, CSS3 (Glassmorphism), JavaScript (Fetch/Chart.js)
- **Architecture**: Domain-Driven Design (DDD)

---

## 📂 Project Structure

```text
├── frontend/             # Dashboard HTML/CSS/JS
├── shems/                # Core Application Source
│   ├── domains/          # Domain-specific logic (Auth, Grid, Household, etc.)
│   ├── core/             # Shared security, events, and caching
│   ├── main.py           # Application Entry Point
├── scripts/              # Setup and seeding scripts
├── logs/                 # System audit logs
```

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.
