# AI Crop Intelligence System

A full-stack machine learning web application that recommends the best crop for a given farm based on environmental and financial parameters. Built as a Final Year Project (CSE 2025).

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, Vite, Recharts, Axios         |
| Backend   | Python, Flask                           |
| ML Models | scikit-learn (RandomForest, LinearRegression) |
| Database  | SQLite                                  |

---

## Features

- Crop recommendation from 10 crops using a Random Forest classifier
- Yield prediction (quintals/acre) using Linear Regression
- Top-3 crop confidence bar chart
- Estimated profit calculation using 2024 MSP market prices
- Risk assessment (Low / Medium / High) based on weather and budget
- Crop sowing and harvest calendar
- Prediction history stored in SQLite and viewable in the UI

---

## Project Structure

```
ai_crop_system/
├── backend/
│   ├── app.py               # Flask API (predict, history, health endpoints)
│   ├── database.py          # SQLite helpers (init, save, fetch)
│   ├── generate_dataset.py  # Synthetic training data generator
│   ├── model_train.py       # Train and save ML models
│   ├── requirements.txt     # Python dependencies
│   ├── dataset/             # Generated CSV (auto-created)
│   └── models/              # Saved .pkl model files (auto-created)
└── frontend/
    ├── index.html
    ├── vite.config.js        # Dev server on :3000, proxies /api to :5000
    ├── package.json
    └── src/
        ├── App.jsx           # Root component — wires all views together
        ├── main.jsx          # React entry point
        ├── index.css         # Design tokens and global styles
        ├── components/
        │   ├── Navbar.jsx
        │   ├── FarmForm.jsx        # 8-input farm parameter form
        │   ├── ResultDashboard.jsx # 4 metric cards + crop calendar
        │   └── LoadingSpinner.jsx
        └── services/
            └── api.js        # Axios wrappers for /api/predict and /api/history
```

---

## Supported Crops

Rice, Wheat, Maize, Cotton, Soybean, Groundnut, Sugarcane, Onion, Potato, Turmeric

---

## Input Parameters

| Parameter          | Type    | Range / Options                        |
|--------------------|---------|----------------------------------------|
| Location / Village | Text    | Free text                              |
| Soil Type          | Select  | Sandy, Loamy, Clay, Black, Red         |
| Land Size          | Number  | 0.5 – 100 acres                        |
| Water Availability | Select  | Low, Medium, High                      |
| Temperature        | Slider  | 10 – 45 °C                             |
| Rainfall           | Slider  | 200 – 2500 mm/year                     |
| Humidity           | Slider  | 30 – 95 %                              |
| Budget             | Slider  | ₹5,000 – ₹5,00,000                     |

---

## Setup & Running

### Prerequisites
- Python 3.9+
- Node.js 18+

### 1 — Backend (one-time setup)

```bash
cd ai_crop_system/backend
pip install -r requirements.txt
python generate_dataset.py   # creates dataset/crop_data.csv
python model_train.py        # trains models, saves to models/
```

### 2 — Start Flask API

```bash
cd ai_crop_system/backend
python app.py
# Running on http://localhost:5000
```

### 3 — Start React Frontend

```bash
cd ai_crop_system/frontend
npm install
npm run dev
# Running on http://localhost:3000
```

Open **http://localhost:3000** in your browser.

---

## API Endpoints

| Method | Endpoint      | Description                            |
|--------|---------------|----------------------------------------|
| POST   | /api/predict  | Accept farm inputs, return prediction  |
| GET    | /api/history  | Return last 10 saved predictions       |
| GET    | /api/health   | Check server and model load status     |

### Sample Request — POST /api/predict

```json
{
  "location": "Pune, Maharashtra",
  "soilType": "Black",
  "landSize": 5,
  "temperature": 28,
  "rainfall": 900,
  "humidity": 65,
  "budget": 80000,
  "waterAvailability": "Medium"
}
```

### Sample Response

```json
{
  "crop": "Cotton",
  "yieldPerAcre": 11.4,
  "totalYield": 57.0,
  "profit": 376740,
  "risk": "Low",
  "confidence": 87.3,
  "marketPrice": 6620,
  "calendar": "Sow May-Jun · Harvest Oct-Dec · 150-180 days",
  "top3": [
    { "crop": "Cotton",   "confidence": 87.3 },
    { "crop": "Soybean",  "confidence": 8.1  },
    { "crop": "Groundnut","confidence": 4.6  }
  ]
}
```

---

## ML Model Details

| Model           | Algorithm            | Target             | Metric           |
|-----------------|----------------------|--------------------|------------------|
| Crop Classifier | Random Forest (100 trees, max_depth=10) | Crop name | Accuracy ~95%+ |
| Yield Regressor | Linear Regression    | Quintals/acre      | RMSE printed at train time |

Training data: 300 synthetic samples (30 per crop) generated from agronomically realistic parameter ranges with random noise.

---

## Market Prices (MSP 2024 Reference)

| Crop      | Price (₹/quintal) |
|-----------|-------------------|
| Rice      | 2,183             |
| Wheat     | 2,275             |
| Maize     | 1,962             |
| Cotton    | 6,620             |
| Soybean   | 4,600             |
| Groundnut | 6,377             |
| Sugarcane | 350               |
| Onion     | 1,500             |
| Potato    | 1,200             |
| Turmeric  | 12,000            |
