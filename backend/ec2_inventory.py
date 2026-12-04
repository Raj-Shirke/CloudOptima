
from aws_config import get_client

def get_ec2_inventory():

    ec2 = get_client("ec2")

    instances = []
    running_instances = 0
    stopped_instances = 0

    paginator = ec2.get_paginator("describe_instances")

    for response in paginator.paginate():
        for reservation in response["Reservations"]:
            for instance in reservation["Instances"]:

                status = instance["State"]["Name"]

                instances.append({
                    "instance_id": instance["InstanceId"],
                    "instance_type": instance["InstanceType"],
                    "status": status
                })

                if status == "running":
                    running_instances += 1

                elif status == "stopped":
                    stopped_instances += 1

    return {
        "total_instances": len(instances),
        "running_instances": running_instances,
        "stopped_instances": stopped_instances,
        "instances": instances
    }


if __name__ == "__main__":
    print(get_ec2_inventory())
