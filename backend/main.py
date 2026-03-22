"""
AI-Driven Early Warning System for Internal & Privileged User Fraud
====================================================================
FastAPI backend with full ML pipeline:
  1. Receives user events + Big Five personality traits
  2. Engineers features identical to the training script
  3. Scales with the saved scaler
  4. Runs IsolationForest.predict + decision_function for continuous scoring
  5. Returns risk score, alert level, breakdown, personality risk, distributions
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import joblib
import numpy as np
import os

app = FastAPI(title="ThreatSense AI — Early Warning System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://*.onrender.com",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_origin_regex=r"https://.*\.onrender\.com",
)

# ── Load v2 model & scaler ───────────────────────────────────────────────────
BASE_DIR   = os.path.dirname(os.path.abspath(__file__))
MODELS_DIR = os.path.join(BASE_DIR, "..", "models")

model  = joblib.load(os.path.join(MODELS_DIR, "iso_model_v2.pkl"))
scaler = joblib.load(os.path.join(MODELS_DIR, "scaler_v2.pkl"))


@app.get("/api/health")
def health():
    return {"status": "ok", "model": "IsolationForest v2", "features": 9}


@app.post("/api/predict")
def predict(data: dict):
    """
    Payload:
      {
        "events": [
          {"date": "...", "size": 450, "attachments": 1,
           "system": "Core Banking", "activity": "Login", "device": "PC-01"},
          ...
        ],
        "O": 0.5, "C": 0.7, "E": 0.5, "A": 0.6, "N": 0.3
      }
    """
    events = data.get("events", [])
    if not events:
        return {"error": "No events provided"}

    # ── Step 1: Parse dates & compute per-event features ─────────────────────
    hours       = []
    sizes       = []
    attachments = []
    activities  = []

    for ev in events:
        # Extract hour from ISO timestamp
        date_str = str(ev.get("date", ""))
        try:
            h = int(date_str[11:13]) if len(date_str) >= 13 else 12
        except (ValueError, IndexError):
            h = 12
        hours.append(h)
        sizes.append(float(ev.get("size", 450)))
        attachments.append(int(ev.get("attachments", 0)))
        activities.append(str(ev.get("activity", "Login")))

    email_count        = len(events)
    off_hours_count    = sum(1 for h in hours if h < 6 or h > 20)
    total_attachments  = sum(attachments)
    avg_size           = np.mean(sizes) if sizes else 450.0

    # ── Step 2: Engineer features (SAME as training script) ──────────────────
    off_hours_ratio  = off_hours_count / max(email_count, 1)
    attach_intensity = total_attachments / max(email_count, 1)  # attachments per event
    size_norm        = avg_size / 1000.0                         # KB → 0..~6
    count_norm       = email_count / 15.0                        # 1-15 → 0.07..1.0

    O = float(data.get("O", 0.5))
    C = float(data.get("C", 0.5))
    E = float(data.get("E", 0.5))
    A = float(data.get("A", 0.5))
    N = float(data.get("N", 0.5))

    inv_C = 1.0 - C   # low conscientiousness = risky
    inv_A = 1.0 - A   # low agreeableness = risky

    # Feature vector — exact same order as training
    features = np.array([[
        off_hours_ratio,    # 0
        attach_intensity,   # 1
        size_norm,          # 2
        count_norm,         # 3
        N,                  # 4  Neuroticism (high = risky)
        inv_C,              # 5  inv Conscientiousness
        inv_A,              # 6  inv Agreeableness
        E,                  # 7  Extraversion
        O,                  # 8  Openness
    ]])

    # ── Step 3: Scale with the saved scaler ──────────────────────────────────
    X_scaled = scaler.transform(features)

    # ── Step 4: Predict + decision function ──────────────────────────────────
    pred     = model.predict(X_scaled)[0]          # 1 or -1
    df_score = model.decision_function(X_scaled)[0]  # continuous score

    anomaly = 1 if pred == -1 else 0

    # ── Step 5: Convert decision_function → 0-100 risk score ─────────────────
    # decision_function: negative = anomalous, positive = normal
    # Map to 0–100 where 100 = maximum anomaly
    # Typical range: -0.25 (very anomalous) to +0.25 (very normal)
    clipped = np.clip(df_score, -0.30, 0.30)
    risk_score = int(np.round((1 - (clipped + 0.30) / 0.60) * 100))
    risk_score = max(0, min(100, risk_score))

    # ── Step 6: Alert level ──────────────────────────────────────────────────
    if risk_score >= 70:
        alert_level = "HIGH"
    elif risk_score >= 40:
        alert_level = "MEDIUM"
    else:
        alert_level = "LOW"

    # ── Step 7: Breakdown (how much each factor contributed) ─────────────────
    # Use feature importances approximated by magnitude of scaled feature
    f_scaled = X_scaled[0]
    factor_names = [
        "off_hours_ratio", "attach_intensity", "size_norm", "count_norm",
        "neuroticism", "low_conscientiousness", "low_agreeableness",
        "extraversion", "openness"
    ]
    # Absolute contribution of each feature to the anomaly score
    raw_contribs = np.abs(f_scaled)
    total_contribs = raw_contribs.sum()
    norm_contribs  = (raw_contribs / max(total_contribs, 0.01)) * risk_score

    breakdown = {}
    for i, name in enumerate(factor_names):
        breakdown[name] = round(float(norm_contribs[i]), 1)

    # Group into major categories for simpler bar chart
    breakdown_grouped = {
        "Off-Hours Access":      round(float(norm_contribs[0]), 1),
        "Attachment Risk":       round(float(norm_contribs[1]), 1),
        "Data Volume":           round(float(norm_contribs[2]), 1),
        "Session Activity":      round(float(norm_contribs[3]), 1),
        "Personality Risk":      round(float(sum(norm_contribs[4:9])), 1),
    }

    # ── Step 8: Personality risk ─────────────────────────────────────────────
    personality_risk = {
        "O": round(float(norm_contribs[8]), 1),
        "C": round(float(norm_contribs[5]), 1),
        "E": round(float(norm_contribs[7]), 1),
        "A": round(float(norm_contribs[6]), 1),
        "N": round(float(norm_contribs[4]), 1),
    }

    # ── Step 9: Distributions ────────────────────────────────────────────────
    activity_dist = {}
    for act in activities:
        activity_dist[act] = activity_dist.get(act, 0) + 1

    hourly_dist = {}
    for h in hours:
        hourly_dist[h] = hourly_dist.get(h, 0) + 1

    # ── Step 10: Interpretation ──────────────────────────────────────────────
    if alert_level == "HIGH":
        interpretation = "High-risk anomalous behavior detected — potential insider threat requiring immediate investigation."
    elif alert_level == "MEDIUM":
        interpretation = "Moderately suspicious activity detected — enhanced monitoring recommended."
    else:
        interpretation = "Normal operational behavior — no significant risk indicators found."

    return {
        "anomaly":          anomaly,
        "risk_score":       risk_score,
        "alert_level":      alert_level,
        "interpretation":   interpretation,
        "decision_score":   round(float(df_score), 5),

        "features": {
            "email_count":       email_count,
            "off_hours_count":   off_hours_count,
            "off_hours_ratio":   round(off_hours_ratio, 3),
            "total_attachments": total_attachments,
            "attach_intensity":  round(attach_intensity, 2),
            "avg_email_size":    round(avg_size, 1),
            "size_norm":         round(size_norm, 3),
            "count_norm":        round(count_norm, 3),
        },

        "breakdown":             breakdown_grouped,
        "breakdown_detail":      breakdown,
        "personality_risk":      personality_risk,
        "activity_distribution": activity_dist,
        "hourly_distribution":   hourly_dist,
    }


# ── Serve React frontend ─────────────────────────────────────────────────────
FRONTEND_DIR = os.path.join(BASE_DIR, "..", "frontend", "dist")

if os.path.isdir(FRONTEND_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIR, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        file_path = os.path.join(FRONTEND_DIR, full_path)
        if full_path and os.path.isfile(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))