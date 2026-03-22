import pandas as pd
import numpy as np
import joblib
import os
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import IsolationForest

# =========================
# FILE PATHS
# =========================
email_path = r"C:\Users\navee\Downloads\archive\email.csv"
psy_path = r"C:\Users\navee\Downloads\archive\psychometric.csv"

# =========================
# CHECK FILES
# =========================
for path in [email_path, psy_path]:
    if not os.path.exists(path):
        raise FileNotFoundError(f"File not found: {path}")

print("✅ Files found")

# =========================
# LOAD DATA
# =========================
email = pd.read_csv(email_path)
psy = pd.read_csv(psy_path)

# =========================
# CLEANING
# =========================
email['date'] = pd.to_datetime(email['date'], errors='coerce')
email['date'] = email['date'].fillna(pd.Timestamp('2000-01-01'))

# SAFE fillna
num_cols = email.select_dtypes(include=['int64','float64']).columns
cat_cols = email.select_dtypes(include=['object','string']).columns

email[num_cols] = email[num_cols].fillna(0)
email[cat_cols] = email[cat_cols].fillna('unknown')

# =========================
# FEATURE ENGINEERING
# =========================
email['hour'] = email['date'].dt.hour
email['is_off_hours'] = ((email['hour'] < 6) | (email['hour'] > 20)).astype(int)

email_features = email.groupby('user').agg({
    'id': 'count',
    'is_off_hours': 'sum',
    'size': 'mean',
    'attachments': 'sum'
}).rename(columns={
    'id': 'email_count',
    'is_off_hours': 'off_hours_email',
    'size': 'avg_email_size',
    'attachments': 'total_attachments'
}).reset_index()

email_features['high_activity'] = (email_features['email_count'] > 50).astype(int)
email_features['attachment_risk'] = (email_features['total_attachments'] > 10).astype(int)

email_features['email_rate'] = email_features['email_count'] / (email_features['off_hours_email'] + 1)
email_features['attachment_ratio'] = email_features['total_attachments'] / (email_features['email_count'] + 1)

# =========================
# FIX PSY DATA
# =========================
psy.rename(columns={'user_id': 'user'}, inplace=True)

email_features['user'] = email_features['user'].astype(str).str.lower().str.strip()
psy['user'] = psy['user'].astype(str).str.lower().str.strip()

# =========================
# MERGE
# =========================
df = pd.merge(email_features, psy, on='user', how='inner')

print("Merged shape:", df.shape)

# =========================
# FEATURES
# =========================
features = [
    'email_count','off_hours_email','avg_email_size','total_attachments',
    'high_activity','attachment_risk','email_rate','attachment_ratio',
    'O','C','E','A','N'
]

X = df[features]

# =========================
# SCALING
# =========================
scaler = StandardScaler()
X_scaled = scaler.fit_transform(X)

# =========================
# MODEL (ANOMALY)
# =========================
model = IsolationForest(n_estimators=300, contamination=0.1, random_state=42)

df['anomaly'] = model.fit_predict(X_scaled)
df['anomaly'] = df['anomaly'].map({1:0, -1:1})

# =========================
# RISK SCORE
# =========================
def risk_score(row):
    score = 0
    if row['anomaly']:
        score += 50
    if row['off_hours_email'] > 5:
        score += 20
    if row['total_attachments'] > 10:
        score += 20
    if row['high_activity']:
        score += 10
    return min(score, 100)

df['risk_score'] = df.apply(risk_score, axis=1)

# =========================
# SAVE
# =========================
os.makedirs("models", exist_ok=True)

joblib.dump(model, "models/iso_model.pkl")
joblib.dump(scaler, "models/scaler.pkl")

df.to_csv("models/processed_data.csv", index=False)

print("🎉 Training Completed Successfully")