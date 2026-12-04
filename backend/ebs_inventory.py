
from aws_config import get_client

def get_ebs_inventory():

    ec2 = get_client("ec2")

    volumes = []
    unattached_volumes = 0
    total_storage = 0

    paginator = ec2.get_paginator("describe_volumes")

    for response in paginator.paginate():
        for volume in response["Volumes"]:

            status = volume["State"]
            recommendation = "No unattached-volume issue detected"

            total_storage += volume["Size"]

            if status == "available":
                unattached_volumes += 1
                recommendation = "Unattached volume. Review for potential savings."

            volumes.append({
                "volume_id": volume["VolumeId"],
                "size_gib": volume["Size"],
                "volume_type": volume["VolumeType"],
                "status": status,
                "recommendation": recommendation
            })

    return {
        "total_volumes": len(volumes),
        "unattached_volumes": unattached_volumes,
        "total_storage_gib": total_storage,
        "volumes": volumes
    }


if __name__ == "__main__":
    print(get_ebs_inventory())
