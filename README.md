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
## Screenshots
<img width="1900" height="837" alt="image" src="https://github.com/user-attachments/assets/6dfbd183-f1ae-464d-9940-027c1c3eb4a7" />

<img width="1895" height="841" alt="image" src="https://github.com/user-attachments/assets/f3dc93e0-549f-4aed-84e6-599bc8997e1c" />
