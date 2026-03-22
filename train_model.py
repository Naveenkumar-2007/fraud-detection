"""
train_model.py
==============
Generates synthetic session-level data (1–15 events per session) and trains a
fresh IsolationForest that works correctly with the app's 1–10 event inputs.

Features used (same order MUST be used in backend/main.py):
  [off_hours_ratio, attach_intensity, size_norm, count_norm,
   N, inv_C, inv_A, E, O]

Run once from the project root:
    python train_model.py
"""
import os
import numpy as np
import joblib
from sklearn.ensemble import IsolationForest
from sklearn.preprocessing import StandardScaler

np.random.seed(42)
os.makedirs("models", exist_ok=True)

N_TOTAL      = 5000
CONTAMINATION = 0.15          # 15 % anomalies in the training set

n_normal = int(N_TOTAL * (1 - CONTAMINATION))
n_anom   = N_TOTAL - n_normal

# ── helper ────────────────────────────────────────────────────────────────────
def make_batch(n: int, mode: str) -> np.ndarray:
    """Return (n, 9) feature matrix for one class."""
    ec = np.random.randint(1, 16, n).astype(float)   # email_count 1-15

    if mode == "normal":
        off_r  = np.random.beta(1, 9, n)              # mostly low off-hours
        size   = np.random.normal(480, 130, n).clip(80, 1600)
        att_pe = np.random.exponential(0.35, n).clip(0, 2.0)  # attachments/event
        N_tr   = np.random.beta(2, 6, n)              # low neuroticism
        C_tr   = np.random.beta(6, 2, n)              # high conscientiousness
        A_tr   = np.random.beta(5, 2, n)              # high agreeableness
        E_tr   = np.random.beta(3, 3, n)
        O_tr   = np.random.beta(3, 3, n)

    else:  # anomalous  — three sub-types
        atype  = np.random.choice(["offhours", "attachment", "both"], n,
                                  p=[0.40, 0.30, 0.30])

        # off-hours ratio
        off_r = np.where(np.isin(atype, ["offhours", "both"]),
                         np.random.beta(7, 2, n),
                         np.random.beta(1, 7, n))

        # avg size — large for attachment-heavy, erratic for others
        size  = np.where(np.isin(atype, ["attachment", "both"]),
                         np.random.normal(2200, 600, n).clip(400, 6000),
                         np.random.normal(480,  300, n).clip(10,  4000))

        # attachments per event
        att_pe = np.where(np.isin(atype, ["attachment", "both"]),
                          np.random.exponential(3.0, n).clip(1.0, 10.0),
                          np.random.exponential(0.4, n).clip(0.0,  2.5))

        N_tr   = np.random.beta(6, 2, n)              # high neuroticism
        C_tr   = np.random.beta(1, 5, n)              # low conscientiousness
        A_tr   = np.random.beta(1, 5, n)              # low agreeableness
        E_tr   = np.random.beta(4, 2, n)
        O_tr   = np.random.beta(4, 2, n)

    return np.column_stack([
        off_r,              # 0  off_hours_ratio
        att_pe,             # 1  attach_intensity (attachments per event)
        size / 1000.0,      # 2  size_norm  (KB → ~0..6)
        ec   / 15.0,        # 3  count_norm (1-15 → 0.07..1.0)
        N_tr,               # 4  Neuroticism
        1.0 - C_tr,         # 5  inv_Conscientiousness (high = risky)
        1.0 - A_tr,         # 6  inv_Agreeableness      (high = risky)
        E_tr,               # 7  Extraversion
        O_tr,               # 8  Openness
    ])

# ── build data ────────────────────────────────────────────────────────────────
X = np.vstack([
    make_batch(n_normal, "normal"),
    make_batch(n_anom,   "anomaly"),
])

# ── scale ─────────────────────────────────────────────────────────────────────
scaler   = StandardScaler()
X_scaled = scaler.fit_transform(X)

# ── train ─────────────────────────────────────────────────────────────────────
model = IsolationForest(
    n_estimators=500,
    contamination=CONTAMINATION,
    max_features=0.8,
    max_samples="auto",
    random_state=42,
    n_jobs=-1,
)
model.fit(X_scaled)

# ── sanity check ──────────────────────────────────────────────────────────────
preds    = model.predict(X_scaled)
n_flagged = (preds == -1).sum()
print(f"Training complete — {len(X)} samples, {n_flagged} flagged "
      f"({n_flagged / len(X) * 100:.1f} % anomalies)")

# Spot-check: typical normal vs typical anomaly
sample_normal = np.array([[0.02, 0.3, 0.45, 0.4, 0.2, 0.1, 0.1, 0.5, 0.5]])
sample_anom   = np.array([[0.85, 4.0, 2.50, 0.6, 0.9, 0.8, 0.8, 0.6, 0.6]])
for label, s in [("normal", sample_normal), ("anomaly", sample_anom)]:
    xs = scaler.transform(s)
    p  = model.predict(xs)[0]
    df = model.decision_function(xs)[0]
    print(f"  {label:8s} → pred={'ANOMALY' if p==-1 else 'NORMAL':7s}  df={df:.4f}")

# ── save ──────────────────────────────────────────────────────────────────────
joblib.dump(model,  "models/iso_model_v2.pkl")
joblib.dump(scaler, "models/scaler_v2.pkl")
print("✅  models/iso_model_v2.pkl & scaler_v2.pkl saved.")
