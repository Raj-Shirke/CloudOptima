
from aws_config import get_client
from settings import DYNAMODB_TABLE


def get_dynamodb_client():
    return get_client("dynamodb")


def check_dynamodb_connection():

    dynamodb = get_dynamodb_client()

    response = dynamodb.describe_table(
        TableName=DYNAMODB_TABLE
    )

    table = response["Table"]

    return {
        "table_name": table["TableName"],
        "status": table["TableStatus"],
        "item_count": table.get("ItemCount", 0),
        "table_size_bytes": table.get("TableSizeBytes", 0)
    }


if __name__ == "__main__":
    print(check_dynamodb_connection())
