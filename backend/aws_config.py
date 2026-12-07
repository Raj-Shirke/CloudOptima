import boto3

from settings import AWS_PROFILE, AWS_REGION


if AWS_PROFILE:
    session = boto3.Session(
        profile_name=AWS_PROFILE,
        region_name=AWS_REGION
    )
else:
    session = boto3.Session(
        region_name=AWS_REGION
    )


def get_client(service_name):
    if service_name == "ce":
        return session.client(
            service_name,
            region_name="us-east-1"
        )

    return session.client(service_name)