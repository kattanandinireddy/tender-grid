import json
import time
from typing import Optional

import redis
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from database import calculate_risk_flag, get_connection, init_db

app = FastAPI(title="TenderGrid API", version="1.0.0")

# Allow the Vite React dev server to call our API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SUMMARY_CACHE_KEY = "tendergrid:summary"
CACHE_TTL_SECONDS = 60

# Simple in-memory fallback cache if Redis is not running locally
memory_cache: dict[str, tuple[float, dict]] = {}

# Try connecting to local Redis; failures are handled gracefully below
redis_client = redis.Redis.from_url(
    "redis://localhost:6379",
    decode_responses=True,
    socket_connect_timeout=0.5,
)


class BidCreate(BaseModel):
    vendor_name: str = Field(..., min_length=1)
    tender_category: str = Field(..., min_length=1)
    baseline_estimate: int = Field(..., gt=0)
    quoted_price: int = Field(..., gt=0)
    tech_score: int = Field(..., ge=50, le=98)
    delivery_days: int = Field(..., gt=0)
    is_compliant: bool = True
    notes: str = ""


@app.on_event("startup")
def on_startup() -> None:
    init_db()


def clear_summary_cache() -> None:
    """Invalidate both Redis and in-memory summary caches after a new bid."""
    memory_cache.pop(SUMMARY_CACHE_KEY, None)
    try:
        redis_client.delete(SUMMARY_CACHE_KEY)
    except Exception:
        pass


@app.get("/api/bids")
def list_bids(
    category: Optional[str] = None,
    risk_flag: Optional[str] = None,
    search: Optional[str] = None,
):
    """Return all bids matching optional category, risk_flag, and search filters."""
    query = "SELECT * FROM bids WHERE 1=1"
    params: list = []

    if category and category != "All":
        query += " AND tender_category = ?"
        params.append(category)

    if risk_flag and risk_flag != "All":
        query += " AND risk_flag = ?"
        params.append(risk_flag)

    if search and search.strip():
        query += " AND LOWER(vendor_name) LIKE ?"
        params.append(f"%{search.strip().lower()}%")

    query += " ORDER BY id DESC"

    conn = get_connection()
    rows = conn.execute(query, params).fetchall()
    conn.close()

    return [
        {**dict(row), "is_compliant": bool(row["is_compliant"])}
        for row in rows
    ]


@app.get("/api/summary")
def get_summary():
    """Compute KPI summary with Redis caching (60s TTL) and memory fallback."""
    # 1. Try Redis first
    try:
        cached_json = redis_client.get(SUMMARY_CACHE_KEY)
        if cached_json:
            data = json.loads(cached_json)
            data["cache_source"] = "redis"
            return data
    except Exception:
        pass

    # 2. Fall back to in-memory dictionary cache if Redis is unavailable
    cached_entry = memory_cache.get(SUMMARY_CACHE_KEY)
    if cached_entry and (time.time() - cached_entry[0]) < CACHE_TTL_SECONDS:
        return {**cached_entry[1], "cache_source": "memory"}

    # 3. Compute fresh summary from SQLite
    conn = get_connection()
    rows = conn.execute("SELECT * FROM bids").fetchall()
    conn.close()

    total_bids = len(rows)
    if total_bids == 0:
        summary = {
            "total_bids": 0,
            "average_quote": 0,
            "outlier_count": 0,
            "compliance_rate": 0.0,
            "category_averages": [],
        }
    else:
        total_quote = sum(r["quoted_price"] for r in rows)
        outlier_count = sum(1 for r in rows if r["risk_flag"] != "Normal")
        compliant_count = sum(1 for r in rows if r["is_compliant"])

        # Group quoted prices by category for per-category averages
        by_category: dict[str, list[int]] = {}
        for r in rows:
            by_category.setdefault(r["tender_category"], []).append(r["quoted_price"])

        category_averages = [
            {
                "category": cat,
                "average_quote": round(sum(prices) / len(prices)),
                "count": len(prices),
            }
            for cat, prices in sorted(by_category.items())
        ]

        summary = {
            "total_bids": total_bids,
            "average_quote": round(total_quote / total_bids),
            "outlier_count": outlier_count,
            "compliance_rate": round((compliant_count / total_bids) * 100, 1),
            "category_averages": category_averages,
        }

    # Save into Redis (if available) and in-memory fallback
    try:
        redis_client.setex(SUMMARY_CACHE_KEY, CACHE_TTL_SECONDS, json.dumps(summary))
    except Exception:
        pass
    memory_cache[SUMMARY_CACHE_KEY] = (time.time(), summary)

    return {**summary, "cache_source": "database"}


@app.post("/api/bids", status_code=201)
def create_bid(bid: BidCreate):
    """Insert a new vendor bid, compute its risk_flag, and clear summary cache."""
    risk_flag = calculate_risk_flag(bid.quoted_price, bid.baseline_estimate)

    conn = get_connection()
    cursor = conn.execute(
        """
        INSERT INTO bids (
            vendor_name, tender_category, baseline_estimate, quoted_price,
            tech_score, delivery_days, is_compliant, risk_flag, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            bid.vendor_name.strip(),
            bid.tender_category,
            bid.baseline_estimate,
            bid.quoted_price,
            bid.tech_score,
            bid.delivery_days,
            bid.is_compliant,
            risk_flag,
            bid.notes.strip(),
        ),
    )
    conn.commit()
    new_id = cursor.lastrowid
    row = conn.execute("SELECT * FROM bids WHERE id = ?", (new_id,)).fetchone()
    conn.close()

    clear_summary_cache()

    return {**dict(row), "is_compliant": bool(row["is_compliant"])}
