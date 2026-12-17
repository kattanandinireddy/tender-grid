import os
import sqlite3

# Store bids.db in the same folder as this file
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bids.db")


def get_connection() -> sqlite3.Connection:
    """Open a SQLite connection with dictionary-like row access."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Create the bids table if it does not already exist."""
    conn = get_connection()
    conn.execute(
        """
        CREATE TABLE IF NOT EXISTS bids (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            vendor_name TEXT NOT NULL,
            tender_category TEXT NOT NULL,
            baseline_estimate INTEGER NOT NULL,
            quoted_price INTEGER NOT NULL,
            tech_score INTEGER NOT NULL,
            delivery_days INTEGER NOT NULL,
            is_compliant BOOLEAN NOT NULL,
            risk_flag TEXT NOT NULL,
            notes TEXT NOT NULL DEFAULT ''
        )
        """
    )
    conn.commit()
    conn.close()


def calculate_risk_flag(quoted_price: int, baseline_estimate: int) -> str:
    """Flag bids that are more than 25% below or above the baseline estimate."""
    if baseline_estimate <= 0:
        return "Normal"
    if quoted_price < 0.75 * baseline_estimate:
        return "Underpriced Risk"
    if quoted_price > 1.25 * baseline_estimate:
        return "Overpriced"
    return "Normal"
