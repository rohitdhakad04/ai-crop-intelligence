from flask import Flask, request, jsonify
import pickle
import numpy as np
import os
from database import save_prediction, get_recent

app = Flask(__name__)

# CORS headers — allows React on port 3000 to call Flask on port 5000
@app.after_request
def cors(r):
    r.headers["Access-Control-Allow-Origin"]  = "*"
    r.headers["Access-Control-Allow-Headers"] = "Content-Type"
    r.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
    return r

# MSP / market prices in INR per quintal (2024 reference rates)
MARKET = {
    "Rice":2183, "Wheat":2275, "Maize":1962, "Cotton":6620,
    "Soybean":4600, "Groundnut":6377, "Sugarcane":350,
    "Onion":1500, "Potato":1200, "Turmeric":12000
}

# Encoding maps — must match generate_dataset.py exactly
SOIL  = {"Sandy":0, "Loamy":1, "Clay":2, "Black":3, "Red":4}
WATER = {"Low":0, "Medium":1, "High":2}

# Crop sowing and harvest calendar for display in results
CALENDAR = {
    "Rice":      "Sow Jun-Jul · Harvest Oct-Nov · 120-150 days",
    "Wheat":     "Sow Nov-Dec · Harvest Mar-Apr · 110-130 days",
    "Maize":     "Sow Jun-Jul · Harvest Sep-Oct · 90-110 days",
    "Cotton":    "Sow May-Jun · Harvest Oct-Dec · 150-180 days",
    "Soybean":   "Sow Jun-Jul · Harvest Oct-Nov · 90-100 days",
    "Groundnut": "Sow Jun-Jul · Harvest Oct-Nov · 100-130 days",
    "Sugarcane": "Sow Feb-Mar · Harvest Dec-Feb · 12-18 months",
    "Onion":     "Sow Oct-Nov · Harvest Feb-Mar · 100-120 days",
    "Potato":    "Sow Oct-Nov · Harvest Jan-Feb · 80-100 days",
    "Turmeric":  "Sow May-Jun · Harvest Jan-Mar · 8-10 months",
}

# Load trained models at server startup — fail gracefully if not trained yet
try:
    crop_model  = pickle.load(open("models/crop_model.pkl","rb"))
    yield_model = pickle.load(open("models/yield_model.pkl","rb"))
    print("Models loaded OK")
except FileNotFoundError:
    crop_model = yield_model = None
    print("ERROR: Run model_train.py first")

def calc_risk(temp, rain, budget, water):
    """Return High / Medium / Low risk based on environmental and financial conditions."""
    if temp > 42 or rain < 200 or rain > 2500: return "High"
    if budget < 15000 or water == "Low":        return "Medium"
    return "Low"

@app.route("/api/predict", methods=["POST","OPTIONS"])
def predict():
    """Accept farm inputs from React, run ML models, return JSON prediction."""
    # Return empty 200 for CORS preflight requests
    if request.method == "OPTIONS":
        return jsonify({}), 200

    if not crop_model:
        return jsonify({"error": "Run model_train.py first"}), 500

    try:
        d         = request.get_json(force=True)
        location  = str(d.get("location","Unknown"))
        soil_str  = str(d.get("soilType","Loamy"))
        water_str = str(d.get("waterAvailability","Medium"))
        land      = float(d.get("landSize", 1))
        temp      = float(d.get("temperature", 25))
        rain      = float(d.get("rainfall", 800))
        hum       = float(d.get("humidity", 60))
        budget    = float(d.get("budget", 50000))

        # Build feature array — shape (1, 7) matching FEATURES order in model_train.py
        X = np.array([[temp, hum, rain,
                       SOIL.get(soil_str, 1),
                       land,
                       WATER.get(water_str, 1),
                       budget]])

        # Crop classification and yield regression
        crop       = str(crop_model.predict(X)[0])
        yield_val  = max(0.1, float(yield_model.predict(X)[0]))

        # Top-3 crop recommendations with confidence scores for bar chart
        proba    = crop_model.predict_proba(X)[0]
        classes  = crop_model.classes_
        top3_idx = np.argsort(proba)[::-1][:3]
        top3     = [{"crop": str(classes[i]),
                     "confidence": round(float(proba[i])*100, 1)}
                    for i in top3_idx]
        confidence = round(float(proba[list(classes).index(crop)])*100, 1)

        # Financial calculations using MSP market price
        price       = MARKET.get(crop, 2000)
        total_yield = round(yield_val * land, 2)
        profit      = round(total_yield * price, 0)
        risk        = calc_risk(temp, rain, budget, water_str)

        # Persist prediction to SQLite for history display
        save_prediction({
            "location": location, "soil_type": soil_str,
            "land_size": land, "temperature": temp,
            "rainfall": rain, "humidity": hum,
            "budget": budget, "water_availability": water_str,
            "predicted_crop": crop, "predicted_yield": yield_val,
            "estimated_profit": profit, "risk_level": risk
        })

        return jsonify({
            "crop":         crop,
            "yieldPerAcre": round(yield_val, 1),
            "totalYield":   total_yield,
            "profit":       int(profit),
            "risk":         risk,
            "confidence":   confidence,
            "marketPrice":  price,
            "top3":         top3,
            "calendar":     CALENDAR.get(crop, "Consult agriculture officer"),
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/history")
def history():
    """Return last 10 saved predictions from SQLite."""
    return jsonify({"predictions": get_recent(10)})

@app.route("/api/health")
def health():
    """Simple health check endpoint for debugging."""
    return jsonify({"status": "ok", "modelsLoaded": crop_model is not None})

if __name__ == "__main__":
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=False)
