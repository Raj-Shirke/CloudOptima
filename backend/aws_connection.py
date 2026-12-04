
import boto3

session = boto3.Session(
    profile_name="cloudoptima",
    region_name="ap-southeast-2"
)

sts = session.client("sts")

response = sts.get_caller_identity()

print("AWS connection successful!")
print("Account ID:", response["Account"])
print("Region:", session.region_name)
