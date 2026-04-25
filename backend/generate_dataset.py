import pandas as pd
import numpy as np
import os

# Seed for reproducibility across runs
np.random.seed(42)

# Each crop maps to realistic agronomic parameter ranges
CROP_PARAMS = {
    "Rice":      {"temp":(22,35),"hum":(70,95),"rain":(1200,2500),"soil":[1,2],"water":2,"yield":(20,35)},
    "Wheat":     {"temp":(12,25),"hum":(40,70),"rain":(300,800),  "soil":[0,1],"water":1,"yield":(15,25)},
    "Maize":     {"temp":(20,35),"hum":(50,80),"rain":(600,1200), "soil":[0,1,2],"water":1,"yield":(25,40)},
    "Cotton":    {"temp":(25,40),"hum":(40,75),"rain":(500,1000), "soil":[3],"water":1,"yield":(8,15)},
    "Soybean":   {"temp":(20,35),"hum":(55,80),"rain":(600,1100), "soil":[3],"water":1,"yield":(8,14)},
    "Groundnut": {"temp":(25,35),"hum":(45,75),"rain":(400,700),  "soil":[0,4],"water":0,"yield":(8,15)},
    "Sugarcane": {"temp":(24,38),"hum":(60,90),"rain":(1000,2000),"soil":[1,2],"water":2,"yield":(200,350)},
    "Onion":     {"temp":(13,28),"hum":(55,80),"rain":(350,700),  "soil":[1],"water":1,"yield":(80,150)},
    "Potato":    {"temp":(10,25),"hum":(60,85),"rain":(400,700),  "soil":[1,2],"water":1,"yield":(80,200)},
    "Turmeric":  {"temp":(20,35),"hum":(65,90),"rain":(700,1500), "soil":[4,1],"water":1,"yield":(20,35)},
}

rows = []
for crop, p in CROP_PARAMS.items():
    # Generate 30 synthetic samples per crop with small random noise
    for _ in range(30):
        soil  = int(np.random.choice(p["soil"]))
        # Add +/-1 noise to water availability, clamped to valid [0,2]
        water = int(np.clip(p["water"] + np.random.randint(-1,2), 0, 2))
        rows.append({
            "temperature":        round(float(np.random.uniform(*p["temp"])),1),
            "humidity":           round(float(np.random.uniform(*p["hum"])),1),
            "rainfall":           round(float(np.random.uniform(*p["rain"])),1),
            "soil_type_encoded":  soil,
            "land_size":          round(float(np.random.uniform(1,50)),1),
            "water_availability": water,
            "budget":             int(np.random.randint(10000,500000)),
            "crop":               crop,
            "yield_per_acre":     round(float(np.random.uniform(*p["yield"])),2),
        })

df = pd.DataFrame(rows)
os.makedirs("dataset", exist_ok=True)
df.to_csv("dataset/crop_data.csv", index=False)
print(f"Dataset created: {len(df)} rows, columns: {list(df.columns)}")
