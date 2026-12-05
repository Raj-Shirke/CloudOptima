
from dynamodb_repository import (
    save_item,
    get_item,
    query_items
)


def test_database():

    sample_item = {
        "PK": "TEST",
        "SK": "CONNECTION#001",
        "message": "CloudOptima database connected",
        "sample_cost": 12.50,
        "data_source": "synthetic_test"
    }

    print("Saving test item...")

    result = save_item(sample_item)

    print(result)

    print("\nRetrieving test item...")

    item = get_item(
        "TEST",
        "CONNECTION#001"
    )

    print(item)

    assert item is not None
    assert item["message"] == sample_item["message"]

    print("\nQuerying test records...")

    items = query_items("TEST")

    print(items)

    assert len(items) >= 1

    print("\nAll DynamoDB tests passed!")


if __name__ == "__main__":
    test_database()
