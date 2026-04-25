import sqlite3
from datetime import datetime

# SQLite file stored in the backend directory alongside app.py
DB = "predictions.db"

def init_db():
    """Create predictions table if it does not exist."""
    conn = sqlite3.connect(DB)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS predictions (
            id                INTEGER PRIMARY KEY AUTOINCREMENT,
            location          TEXT,
            soil_type         TEXT,
            land_size         REAL,
            temperature       REAL,
            rainfall          REAL,
            humidity          REAL,
            budget            REAL,
            water_availability TEXT,
            predicted_crop    TEXT,
            predicted_yield   REAL,
            estimated_profit  REAL,
            risk_level        TEXT,
            timestamp         TEXT
        )
    """)
    conn.commit()
    conn.close()

def save_prediction(d):
    """Insert one prediction record into the database."""
    conn = sqlite3.connect(DB)
    conn.execute("""
        INSERT INTO predictions (location,soil_type,land_size,temperature,
        rainfall,humidity,budget,water_availability,predicted_crop,
        predicted_yield,estimated_profit,risk_level,timestamp)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
    """, (
        d.get("location","Unknown"), d.get("soil_type",""),
        float(d.get("land_size",0)), float(d.get("temperature",0)),
        float(d.get("rainfall",0)), float(d.get("humidity",0)),
        float(d.get("budget",0)), d.get("water_availability",""),
        d.get("predicted_crop",""), float(d.get("predicted_yield",0)),
        float(d.get("estimated_profit",0)), d.get("risk_level","Low"),
        datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    ))
    conn.commit()
    conn.close()

def get_recent(n=10):
    """Return last n predictions as a list of dicts, newest first."""
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row  # enables dict-like row access
    rows = conn.execute(
        "SELECT * FROM predictions ORDER BY id DESC LIMIT ?", (n,)
    ).fetchall()
    conn.close()
    return [dict(r) for r in rows]

# Auto-initialize the database when this module is imported
init_db()
