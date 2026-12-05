
from datetime import datetime, timezone
from decimal import Decimal

from cost_analysis import (
    get_historical_cost,
    get_service_cost
)

from ec2_inventory import get_ec2_inventory
from resource_inventory import get_s3_inventory
from ebs_inventory import get_ebs_inventory
from recommendation_engine import get_recommendations

from dynamodb_repository import (
    save_item,
    query_items
)


def current_timestamp():

    return datetime.now(
        timezone.utc
    ).isoformat(timespec="microseconds")


def save_cost_history():

    result = get_historical_cost()

    saved = 0
    timestamp = current_timestamp()

    for record in result["history"]:

        item = {
            "PK": "COST",
            "SK": f"MONTH#{record['month']}",
            "month": record["month"],
            "cost": Decimal(str(record["cost"])),
            "currency": record["currency"],
            "estimated": record.get("estimated", False),
            "saved_at": timestamp,
            "data_source": "aws_cost_explorer"
        }

        save_item(item)

        saved += 1

    return {
        "success": True,
        "records_saved": saved
    }


def save_service_snapshot():

    result = get_service_cost()

    timestamp = current_timestamp()

    item = {
        "PK": "SERVICE_COST",
        "SK": f"SNAPSHOT#{timestamp}",
        "saved_at": timestamp,
        "total_services": result["total_services"],
        "services": result["services"],
        "data_source": "aws_cost_explorer"
    }

    save_item(item)

    return {
        "success": True,
        "total_services": result["total_services"],
        "saved_at": timestamp
    }


def save_inventory_snapshot():

    ec2 = get_ec2_inventory()
    s3 = get_s3_inventory()
    ebs = get_ebs_inventory()

    timestamp = current_timestamp()

    item = {
        "PK": "INVENTORY",
        "SK": f"SNAPSHOT#{timestamp}",
        "saved_at": timestamp,

        "total_ec2": ec2["total_instances"],
        "running_ec2": ec2["running_instances"],
        "stopped_ec2": ec2["stopped_instances"],

        "total_s3": s3["total_buckets"],

        "total_ebs": ebs["total_volumes"],
        "unattached_ebs": ebs["unattached_volumes"],
        "total_storage_gib": ebs["total_storage_gib"],

        "data_source": "aws_inventory"
    }

    save_item(item)

    return {
        "success": True,
        "saved_at": timestamp,
        "inventory": item
    }


def save_recommendation_snapshot():

    result = get_recommendations()

    timestamp = current_timestamp()

    item = {
        "PK": "RECOMMENDATION",
        "SK": f"SNAPSHOT#{timestamp}",
        "saved_at": timestamp,
        "total_recommendations":
            result["total_recommendations"],
        "high_priority": result["high_priority"],
        "medium_priority": result["medium_priority"],
        "low_priority": result["low_priority"],
        "informational": result["informational"],
        "recommendations": result["recommendations"],
        "data_source": "cloudoptima_engine"
    }

    save_item(item)

    return {
        "success": True,
        "saved_at": timestamp,
        "total_recommendations":
            result["total_recommendations"]
    }


def get_saved_cost_history(limit=12):

    items = query_items("COST", limit)

    items.sort(key=lambda item: item["month"])

    return {
        "total_records": len(items),
        "history": items
    }


def get_saved_inventory(limit=20):

    items = query_items("INVENTORY", limit)

    return {
        "total_records": len(items),
        "snapshots": items
    }


def get_saved_recommendations(limit=20):

    items = query_items("RECOMMENDATION", limit)

    return {
        "total_records": len(items),
        "snapshots": items
    }


def get_saved_service_costs(limit=20):

    items = query_items("SERVICE_COST", limit)

    return {
        "total_records": len(items),
        "snapshots": items
    }
