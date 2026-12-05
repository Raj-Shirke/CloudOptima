
from decimal import Decimal

from boto3.dynamodb.types import (
    TypeSerializer,
    TypeDeserializer
)

from dynamodb_config import get_dynamodb_client
from settings import DYNAMODB_TABLE


serializer = TypeSerializer()
deserializer = TypeDeserializer()


def convert_floats(value):

    if isinstance(value, float):
        return Decimal(str(value))

    if isinstance(value, dict):
        return {
            key: convert_floats(item)
            for key, item in value.items()
        }

    if isinstance(value, list):
        return [
            convert_floats(item)
            for item in value
        ]

    return value


def serialize_item(item):

    item = convert_floats(item)

    return {
        key: serializer.serialize(value)
        for key, value in item.items()
    }


def deserialize_item(item):

    return {
        key: deserializer.deserialize(value)
        for key, value in item.items()
    }


def save_item(item):

    dynamodb = get_dynamodb_client()

    dynamodb.put_item(
        TableName=DYNAMODB_TABLE,
        Item=serialize_item(item)
    )

    return {
        "success": True,
        "partition_key": item["PK"],
        "sort_key": item["SK"]
    }


def get_item(partition_key, sort_key):

    dynamodb = get_dynamodb_client()

    response = dynamodb.get_item(
        TableName=DYNAMODB_TABLE,
        Key={
            "PK": {"S": partition_key},
            "SK": {"S": sort_key}
        },
        ConsistentRead=True
    )

    item = response.get("Item")

    if item is None:
        return None

    return deserialize_item(item)


def query_items(partition_key, limit=20):

    if not 1 <= limit <= 100:
        raise ValueError("Limit must be between 1 and 100")

    dynamodb = get_dynamodb_client()

    params = {
        "TableName": DYNAMODB_TABLE,
        "KeyConditionExpression": "#pk = :pk",
        "ExpressionAttributeNames": {
            "#pk": "PK"
        },
        "ExpressionAttributeValues": {
            ":pk": {"S": partition_key}
        },
        "ScanIndexForward": False,
        "ConsistentRead": True
    }

    items = []

    while len(items) < limit:

        params["Limit"] = limit - len(items)

        response = dynamodb.query(**params)

        items.extend(
            deserialize_item(item)
            for item in response.get("Items", [])
        )

        last_key = response.get("LastEvaluatedKey")

        if not last_key:
            break

        params["ExclusiveStartKey"] = last_key

    return items
