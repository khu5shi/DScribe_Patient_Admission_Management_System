from datetime import date, datetime
from zoneinfo import ZoneInfo

IST_ZONE = ZoneInfo("Asia/Kolkata")


def today_ist() -> date:
    """Return the current calendar date in Asia/Kolkata."""
    return datetime.now(IST_ZONE).date()
