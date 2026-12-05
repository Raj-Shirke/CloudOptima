
from datetime import date, timedelta

import numpy as np


def generate_demo_dataset(days=90):

    rng = np.random.default_rng(42)

    start_date = date.today() - timedelta(
        days=days
    )

    history = []

    for day in range(days):

        current_date = start_date + timedelta(
            days=day
        )

        trend = 0.50 + day * 0.015

        weekly_pattern = (
            0.20 * np.sin(
                2 * np.pi * day / 7
            )
        )

        noise = rng.normal(0, 0.10)

        spike = 0.60 if day % 17 == 0 else 0

        cost = max(
            0,
            trend + weekly_pattern + noise + spike
        )

        history.append({
            "date": current_date.isoformat(),
            "cost": round(float(cost), 4),
            "currency": "USD",
            "estimated": False
        })

    return history


if __name__ == "__main__":

    dataset = generate_demo_dataset()

    print("Total records:", len(dataset))

    print("First five records:")

    for record in dataset[:5]:
        print(record)
