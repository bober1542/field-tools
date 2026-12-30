from __future__ import annotations

import csv
from datetime import date, datetime, time, timedelta, timezone
from decimal import Decimal
import json
from pathlib import Path
import sys
import urllib.request

# Verify first and last heights against each other and day boundaries.
def verify(rows, live=False):
    if len(rows) != 7:
        raise ValueError("Expected seven full UTC days")
    expected = 981246
    total = 0
    for i, row in enumerate(rows):
        day = date(2026, 12, 23) + timedelta(days=i)
        start = int(datetime.combine(day, time(), tzinfo=timezone.utc).timestamp())
        end = start + 86400
        url = f"https://blockchain.info/blocks/{end * 1000}?format=json"
        lo, hi, count = [int(row[k]) for k in ("first_height", "last_height", "blocks")]
        if (row["day_utc"] != day.isoformat() or row["block_list"] != url
            or lo != expected or hi < lo or hi >= 1050000 or hi - lo + 1 != count):
            raise ValueError(f"Inconsistent range for {day}")
        if Decimal(row["subsidy_btc"]) != count * Decimal("3.125"):
            raise ValueError(f"Incorrect maximum subsidy for {day}")
        if live:
            with urllib.request.urlopen(url, timeout=20) as response:
                data = json.load(response)
            heights = sorted(b["height"] for b in data if start <= b["time"] < end)
            if heights != list(range(lo, hi + 1)):
                raise ValueError(f"Unexpected heights for {day}")
        expected = hi + 1
        total += count
    if expected != 982223 or total != 977:
        raise ValueError("Wrong weekly range")
    return total, total * Decimal("3.125")


if __name__ == "__main__":
    with Path(__file__).with_name("week.csv").open(newline="", encoding="utf-8") as file:
        blocks, maximum = verify(list(csv.DictReader(file)), "--live" in sys.argv)
    print(f"{blocks} blocks. Maximum subsidy {maximum} BTC. Transaction fees excluded.")
