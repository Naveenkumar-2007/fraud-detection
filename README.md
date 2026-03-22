# ThreatSense AI — Early Warning System for Insider Threat Detection

An AI-driven early warning system that detects potential internal and privileged user fraud using **Isolation Forest** anomaly detection combined with **Big Five personality traits** analysis.

## Tech Stack

| Layer     | Technology                                      |
| --------- | ----------------------------------------------- |
| Backend   | Python, FastAPI, scikit-learn, Isolation Forest  |
| Frontend  | React 18, Vite, Tailwind CSS, Recharts          |
| ML Model  | Isolation Forest (unsupervised anomaly detection)|

## Project Structure

```
├── backend/
│   └── main.py              # FastAPI server & prediction endpoint
├── frontend/                # React + Vite dashboard
│   ├── src/
│   └── package.json
├── models/                  # Trained model & scaler (git-ignored)
├── data_pipeline.py         # Data cleaning & feature engineering
├── train_model.py           # Model training script
├── requirements.txt         # Python dependencies
├── start_backend.bat        # Launch backend server
└── start_frontend.bat       # Launch frontend dev server
```

## Getting Started

### Prerequisites

- Python 3.10+
- Node.js 18+

### Backend Setup

```bash
# Create virtual environment
python -m venv .venv
.venv\Scripts\activate        # Windows

# Install dependencies
pip install -r requirements.txt

# Train the model (first time only)
python train_model.py

# Start the backend
uvicorn backend.main:app --reload --port 8000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend API on `http://localhost:8000`.

## API Endpoints

| Method | Endpoint   | Description                          |
| ------ | ---------- | ------------------------------------ |
| GET    | `/`        | Health check                         |
| POST   | `/predict` | Analyze user events & return risk    |

## How It Works

1. **User submits session events** (emails, access logs) along with Big Five personality scores (O, C, E, A, N).
2. **Feature engineering** extracts behavioral indicators — off-hours activity ratio, attachment intensity, data volume, and session frequency.
3. **Isolation Forest** model scores the session against learned normal behavior patterns.
4. **Risk score (0–100)** and **alert level** (LOW / MEDIUM / HIGH) are returned with a detailed breakdown of contributing factors.
