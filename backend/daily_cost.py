
from datetime import date, timedelta
from decimal import Decimal

from cachetools import cached

from aws_config import get_client
from cache_config import cost_cache, cache_lock

from dynamodb_repository import (
    save_item,
    query_items
)


@cached(
    cache=cost_cache,
    lock=cache_lock
)
def get_daily_cost(days=90):

    if not 1 <= days <= 90:
        raise ValueError(
            "Days must be between 1 and 90"
        )

    ce = get_client("ce")

    end_date = date.today()
    start_date = end_date - timedelta(days=days)

    params = {
        "TimePeriod": {
            "Start": start_date.isoformat(),
            "End": end_date.isoformat()
        },
        "Granularity": "DAILY",
        "Metrics": ["UnblendedCost"]
    }

    records = {}

    while True:

        response = ce.get_cost_and_usage(**params)

        for result in response["ResultsByTime"]:

            cost = result["Total"]["UnblendedCost"]

            day = result["TimePeriod"]["Start"]

            records[day] = {
                "date": day,
                "cost": cost["Amount"],
                "currency": cost["Unit"],
                "estimated": result.get(
                    "Estimated", False
                )
            }

        token = response.get("NextPageToken")

        if not token:
            break

        params["NextPageToken"] = token

    history = sorted(
        records.values(),
        key=lambda item: item["date"]
    )

    return {
        "total_days": len(history),
        "history": history
    }


def save_daily_cost_history():

    result = get_daily_cost(90)

    saved = 0

    for record in result["history"]:

        item = {
            "PK": "DAILY_COST",
            "SK": f"DAY#{record['date']}",
            "date": record["date"],
            "cost": Decimal(record["cost"]),
            "currency": record["currency"],
            "estimated": record["estimated"],
            "data_source": "aws_cost_explorer"
        }

        save_item(item)

        saved += 1

    return {
        "success": True,
        "records_saved": saved
    }


def get_saved_daily_cost(limit=90):

    items = query_items(
        "DAILY_COST",
        limit
    )

    items.sort(
        key=lambda item: item["date"]
    )

    return {
        "total_days": len(items),
        "history": items
    }
