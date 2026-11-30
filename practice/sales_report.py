"""Put this file in the Airflow 3 dags directory. Set SALES_CSV for the worker."""
import csv
import os
from datetime import datetime, timezone
from pathlib import Path

from airflow.sdk import dag, task


@dag(schedule=None, start_date=datetime(2026, 1, 1, tzinfo=timezone.utc), catchup=False)
def sales_report():
    @task
    def read_orders():
        with Path(os.environ["SALES_CSV"]).open(encoding="utf-8-sig", newline="") as source:
            return list(csv.DictReader(source))

    @task
    def validate(rows):
        ids = [row["id"] for row in rows]
        if not rows or len(ids) != len(set(ids)):
            raise ValueError("Expected a non-empty file with unique order IDs")
        for row in rows:
            if row["status"] not in {"paid", "cancelled"} or int(row["qty"]) <= 0:
                raise ValueError(f"Invalid order {row['id']}")
        return rows

    @task
    def report(rows):
        total = sum(int(row["qty"]) * int(row["price"]) for row in rows if row["status"] == "paid")
        print(f"paid revenue = {total}")
        return total

    report(validate(read_orders()))


sales_report()
