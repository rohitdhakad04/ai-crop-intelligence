import pandas as pd
import numpy as np
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, mean_squared_error

# Load the generated dataset
df = pd.read_csv("dataset/crop_data.csv")

# Feature columns — must match the order used in app.py prediction
FEATURES = ["temperature","humidity","rainfall","soil_type_encoded","land_size","water_availability","budget"]
X       = df[FEATURES].values
y_crop  = df["crop"].values       # classification target
y_yield = df["yield_per_acre"].values  # regression target

# Split with stratification to ensure each crop appears in both train and test
X_train, X_test, yc_train, yc_test, yy_train, yy_test = train_test_split(
    X, y_crop, y_yield, test_size=0.2, random_state=42, stratify=y_crop)

# Train crop classifier — 100 trees with max depth 10 to avoid overfitting
crop_model = RandomForestClassifier(n_estimators=100, max_depth=10, random_state=42)
crop_model.fit(X_train, yc_train)
print(f"Crop Accuracy: {accuracy_score(yc_test, crop_model.predict(X_test))*100:.1f}%")

# Train yield regressor using the same features
yield_model = LinearRegression()
yield_model.fit(X_train, yy_train)
rmse = np.sqrt(mean_squared_error(yy_test, yield_model.predict(X_test)))
print(f"Yield RMSE: {rmse:.2f} qtl/acre")

# Persist both models as pickle files for Flask to load at startup
os.makedirs("models", exist_ok=True)
with open("models/crop_model.pkl","wb")  as f: pickle.dump(crop_model, f)
with open("models/yield_model.pkl","wb") as f: pickle.dump(yield_model, f)
print("Models saved. Classes:", list(crop_model.classes_))
