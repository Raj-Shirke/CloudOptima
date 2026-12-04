
from aws_config import get_client
from cache_config import cost_cache, cache_lock
from cachetools import cached
from datetime import date
from decimal import Decimal


# MONTHLY COST ANALYSIS

@cached(
    cache=cost_cache,
    key=lambda: ("monthly_cost",),
    lock=cache_lock
)
def get_monthly_cost():

    today = date.today()
    start_date = today.replace(day=1)

    if today == start_date:
        return {
            "total_cost": "0",
            "currency": "USD",
            "message": "No completed days this month"
        }

    ce = get_client("ce")

    response = ce.get_cost_and_usage(
        TimePeriod={
            "Start": start_date.isoformat(),
            "End": today.isoformat()
        },
        Granularity="MONTHLY",
        Metrics=["UnblendedCost"]
    )

    result = response["ResultsByTime"][0]
    cost = result["Total"]["UnblendedCost"]

    return {
        "start_date": start_date.isoformat(),
        "end_date_exclusive": today.isoformat(),
        "total_cost": cost["Amount"],
        "currency": cost["Unit"],
        "estimated": result["Estimated"]
    }


# SERVICE-WISE COST ANALYSIS

@cached(
    cache=cost_cache,
    key=lambda: ("service_cost",),
    lock=cache_lock
)
def get_service_cost():

    today = date.today()
    start_date = today.replace(day=1)

    if today == start_date:
        return {
            "total_services": 0,
            "services": []
        }

    ce = get_client("ce")

    params = {
        "TimePeriod": {
            "Start": start_date.isoformat(),
            "End": today.isoformat()
        },
        "Granularity": "MONTHLY",
        "Metrics": ["UnblendedCost"],
        "GroupBy": [
            {
                "Type": "DIMENSION",
                "Key": "SERVICE"
            }
        ]
    }

    services = []

    while True:

        response = ce.get_cost_and_usage(**params)

        for result in response["ResultsByTime"]:
            for group in result["Groups"]:

                cost = group["Metrics"]["UnblendedCost"]

                services.append({
                    "service": group["Keys"][0],
                    "cost": cost["Amount"],
                    "currency": cost["Unit"]
                })

        next_token = response.get("NextPageToken")

        if not next_token:
            break

        params["NextPageToken"] = next_token

    services.sort(
        key=lambda x: Decimal(x["cost"]),
        reverse=True
    )

    return {
        "total_services": len(services),
        "services": services
    }


# HISTORICAL COST ANALYSIS

@cached(
    cache=cost_cache,
    key=lambda: ("historical_cost",),
    lock=cache_lock
)
def get_historical_cost():

    ce = get_client("ce")

    today = date.today()
    end_date = today.replace(day=1)

    month_index = (
        end_date.year * 12
        + end_date.month - 1
        - 6
    )

    start_date = date(
        month_index // 12,
        month_index % 12 + 1,
        1
    )

    response = ce.get_cost_and_usage(
        TimePeriod={
            "Start": start_date.isoformat(),
            "End": end_date.isoformat()
        },
        Granularity="MONTHLY",
        Metrics=["UnblendedCost"]
    )

    history = []

    for result in response["ResultsByTime"]:

        cost = result["Total"]["UnblendedCost"]

        history.append({
            "month": result["TimePeriod"]["Start"][:7],
            "cost": cost["Amount"],
            "currency": cost["Unit"],
            "estimated": result["Estimated"]
        })

    return {
        "total_months": len(history),
        "history": history
    }
