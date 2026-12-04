
from aws_config import get_client

def get_s3_inventory():

    s3 = get_client("s3")

    response = s3.list_buckets()

    buckets = []

    for bucket in response["Buckets"]:

        buckets.append({
            "name": bucket["Name"],
            "created_on": str(bucket["CreationDate"])
        })

    return {
        "total_buckets": len(buckets),
        "buckets": buckets
    }


if __name__ == "__main__":
    print(get_s3_inventory())
