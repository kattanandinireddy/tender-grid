# TenderGrid — Procurement & Tender Analytics Grid

A clean, beginner-friendly full-stack web app for reviewing vendor bids, spotting pricing outliers, and tracking RFP compliance.

## Project Structure

- `backend/` — FastAPI + SQLite (`bids.db`) + Redis (with automatic in-memory fallback)
- `frontend/` — React + TypeScript + Vite + Tailwind CSS + TanStack Table + Recharts

## Quick Start

### 1. Run the Backend
```bash
cd backend
pip install -r requirements.txt
python seed.py
uvicorn main:app --reload --port 8000
```

### 2. Run the Frontend
```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.
