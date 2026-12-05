
import os
import json
import logging
import boto3

from datetime import datetime, timedelta, timezone
from decimal import Decimal
from botocore.exceptions import ClientError


logger = logging.getLogger()
logger.setLevel(logging.INFO)

TABLE_NAME = os.environ["DYNAMODB_TABLE"]
SNS_TOPIC_ARN = os.environ["SNS_TOPIC_ARN"]

THRESHOLD = Decimal(
    os.environ.get("DAILY_COST_THRESHOLD", "1.00")
)

MODE = os.environ.get("AUTOMATION_MODE", "demo")

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(TABLE_NAME)

sns = boto3.client("sns")

ce = boto3.client(
    "ce",
    region_name="us-east-1"
)


def collect_daily_costs():

    today = datetime.now(timezone.utc).date()

    start = today - timedelta(days=7)

    params = {
        "TimePeriod": {
            "Start": start.isoformat(),
            "End": today.isoformat()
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
                "cost": Decimal(cost["Amount"]),
                "currency": cost["Unit"],
                "estimated": result.get(
                    "Estimated", False
                )
            }

        token = response.get("NextPageToken")

        if not token:
            break

        params["NextPageToken"] = token

    return sorted(
        records.values(),
        key=lambda record: record["date"]
    )


def create_demo_records():

    yesterday = (
        datetime.now(timezone.utc).date()
        - timedelta(days=1)
    )

    return [
        {
            "date": yesterday.isoformat(),
            "cost": Decimal("2.50"),
            "currency": "USD",
            "estimated": False
        }
    ]


def save_daily_records(records):

    for record in records:

        partition = (
            "DEMO_DAILY_COST"
            if MODE == "demo"
            else "DAILY_COST"
        )

        table.put_item(
            Item={
                "PK": partition,
                "SK": f"DAY#{record['date']}",
                **record,
                "data_source": (
                    "synthetic_demo"
                    if MODE == "demo"
                    else "aws_cost_explorer"
                )
            }
        )

    return len(records)


def send_cost_alert(record):

    if record["currency"] != "USD":
        return "unsupported_currency"

    if record["cost"] <= THRESHOLD:
        return "below_threshold"

    prefix = (
        "DEMO_ALERT"
        if MODE == "demo"
        else "ALERT"
    )

    alert_key = f"COST#{record['date']}"

    timestamp = datetime.now(
        timezone.utc
    ).isoformat()

    alert_item = {
        "PK": prefix,
        "SK": alert_key,
        "date": record["date"],
        "cost": record["cost"],
        "currency": record["currency"],
        "threshold": THRESHOLD,
        "estimated": record["estimated"],
        "mode": MODE,
        "status": "PENDING",
        "created_at": timestamp
    }

    try:

        table.put_item(
            Item=alert_item,
            ConditionExpression=(
                "attribute_not_exists(PK) "
                "AND attribute_not_exists(SK)"
            )
        )

    except ClientError as error:

        code = error.response["Error"]["Code"]

        if code == "ConditionalCheckFailedException":
            return "already_recorded"

        raise

    subject = (
        "[DEMO] CloudOptima Cost Alert"
        if MODE == "demo"
        else "CloudOptima AWS Cost Alert"
    )

    message = (
        "CloudOptima Daily Cost Monitoring\n\n"
        f"Mode: {MODE}\n"
        f"Date: {record['date']}\n"
        f"Daily cost: USD {record['cost']:.4f}\n"
        f"Threshold: USD {THRESHOLD:.2f}\n"
        f"Estimated billing data: "
        f"{record['estimated']}\n\n"
        "Your daily cost threshold was exceeded.\n"
        "Review your AWS billing and resources.\n\n"
        "No AWS resources were modified."
    )

    try:

        sns.publish(
            TopicArn=SNS_TOPIC_ARN,
            Subject=subject,
            Message=message
        )

    except Exception:

        alert_item["status"] = "FAILED"

        table.put_item(Item=alert_item)

        raise

    alert_item["status"] = "SENT"

    table.put_item(Item=alert_item)

    return "sent"


def lambda_handler(event, context):

    if MODE not in ["demo", "live"]:
        raise ValueError("Invalid automation mode")

    if not THRESHOLD.is_finite() or THRESHOLD < 0:
        raise ValueError("Invalid cost threshold")

    logger.info(
        "CloudOptima automation started. Mode: %s",
        MODE
    )

    records = (
        create_demo_records()
        if MODE == "demo"
        else collect_daily_costs()
    )

    saved = save_daily_records(records)

    alert_status = "no_data"

    if records:

        latest = records[-1]

        alert_status = send_cost_alert(latest)

    timestamp = datetime.now(
        timezone.utc
    ).isoformat()

    summary = {
        "PK": (
            "DEMO_AUTOMATION"
            if MODE == "demo"
            else "AUTOMATION"
        ),
        "SK": f"RUN#{timestamp}",
        "executed_at": timestamp,
        "mode": MODE,
        "records_saved": saved,
        "alert_status": alert_status,
        "status": "SUCCESS"
    }

    table.put_item(Item=summary)

    result = {
        "success": True,
        "mode": MODE,
        "records_saved": saved,
        "alert_status": alert_status
    }

    logger.info(
        "Automation completed: %s",
        json.dumps(result)
    )

    return result
