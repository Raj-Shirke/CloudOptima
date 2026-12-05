
from dynamodb_repository import query_items


def get_alert_history(mode="live", limit=20):

    partition = (
        "DEMO_ALERT"
        if mode == "demo"
        else "ALERT"
    )

    alerts = query_items(partition, limit)

    return {
        "mode": mode,
        "total_records": len(alerts),
        "alerts": alerts
    }


def get_automation_history(mode="live", limit=20):

    partition = (
        "DEMO_AUTOMATION"
        if mode == "demo"
        else "AUTOMATION"
    )

    records = query_items(partition, limit)

    return {
        "mode": mode,
        "total_records": len(records),
        "executions": records
    }
