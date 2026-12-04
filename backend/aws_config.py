
import boto3

session = boto3.Session(
    profile_name="cloudoptima",
    region_name="ap-southeast-2"
)

def get_client(service_name):

    if service_name == "ce":
        return session.client(
            service_name,
            region_name="us-east-1"
        )

    return session.client(service_name)
