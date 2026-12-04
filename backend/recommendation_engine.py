
def classify_cpu(average_cpu):

    if average_cpu is None:
        return "Unknown"

    elif average_cpu < 10:
        return "Underutilized"

    elif average_cpu < 70:
        return "Normal"

    else:
        return "High utilization"


# EBS STORAGE OPTIMIZATION

def analyze_ebs(volumes):

    recommendations = []

    for volume in volumes:

        if volume["status"] == "available":

            if volume["size_gib"] >= 100:

                issue = "Large unattached EBS volume"

                action = (
                    "Prioritize storage review. "
                    "Verify data and backup requirements."
                )

            else:

                issue = "Unattached EBS volume"

                action = (
                    "Review whether this volume "
                    "is still required."
                )

            recommendations.append({
                "resource_id": volume["volume_id"],
                "resource_type": "EBS",
                "issue": issue,
                "size_gib": volume["size_gib"],
                "priority": "High",
                "recommendation": action
            })

    return recommendations


# EC2 INSTANCE OPTIMIZATION

def analyze_ec2(instances):

    recommendations = []

    for instance in instances:

        if instance["status"] == "stopped":

            recommendations.append({
                "resource_id": instance["instance_id"],
                "resource_type": "EC2",
                "instance_type": instance["instance_type"],
                "issue": "Stopped EC2 instance",
                "priority": "Medium",
                "recommendation": (
                    "Review attached EBS volumes "
                    "and other associated resource costs."
                )
            })

    return recommendations


# CLOUDWATCH CPU OPTIMIZATION

def analyze_cpu(instances):

    recommendations = []

    for instance in instances:

        average_cpu = instance["average_cpu"]
        maximum_cpu = instance["maximum_cpu"]
        datapoints = instance["datapoints"]
        instance_id = instance["instance_id"]

        if (
            average_cpu is None
            or maximum_cpu is None
            or datapoints < 120
        ):

            recommendations.append({
                "resource_id": instance_id,
                "resource_type": "EC2",
                "issue": "Insufficient monitoring data",
                "priority": "Informational",
                "datapoints": datapoints,
                "recommendation": (
                    "Collect more CloudWatch metrics "
                    "before making optimization decisions."
                )
            })

            continue

        classification = classify_cpu(average_cpu)

        if (
            classification == "Underutilized"
            and maximum_cpu < 40
        ):

            recommendations.append({
                "resource_id": instance_id,
                "resource_type": "EC2",
                "issue": "Potentially underutilized EC2 instance",
                "priority": "Medium",
                "average_cpu": average_cpu,
                "maximum_cpu": maximum_cpu,
                "recommendation": (
                    "Review instance rightsizing after "
                    "checking memory, network and "
                    "workload requirements."
                )
            })

        elif classification == "High utilization":

            recommendations.append({
                "resource_id": instance_id,
                "resource_type": "EC2",
                "issue": "High CPU utilization",
                "priority": "Low",
                "average_cpu": average_cpu,
                "maximum_cpu": maximum_cpu,
                "recommendation": (
                    "Review application performance "
                    "and instance capacity."
                )
            })

    return recommendations


# COMBINE AND PRIORITIZE RECOMMENDATIONS

def build_recommendations(volumes, instances, metrics):

    recommendations = []

    recommendations.extend(analyze_ebs(volumes))

    recommendations.extend(analyze_ec2(instances))

    recommendations.extend(analyze_cpu(metrics))

    priority_order = {
        "High": 1,
        "Medium": 2,
        "Low": 3,
        "Informational": 4
    }

    recommendations.sort(
        key=lambda x: priority_order[x["priority"]]
    )

    return {

        "total_recommendations": len(recommendations),

        "high_priority": sum(
            r["priority"] == "High"
            for r in recommendations
        ),

        "medium_priority": sum(
            r["priority"] == "Medium"
            for r in recommendations
        ),

        "low_priority": sum(
            r["priority"] == "Low"
            for r in recommendations
        ),

        "informational": sum(
            r["priority"] == "Informational"
            for r in recommendations
        ),

        "recommendations": recommendations

    }


# CONNECT WITH REAL AWS DATA

def get_recommendations():

    from ec2_inventory import get_ec2_inventory
    from ebs_inventory import get_ebs_inventory
    from cloudwatch_metrics import get_all_ec2_metrics

    ec2 = get_ec2_inventory()
    ebs = get_ebs_inventory()
    metrics = get_all_ec2_metrics()

    return build_recommendations(
        ebs["volumes"],
        ec2["instances"],
        metrics["instances"]
    )


if __name__ == "__main__":

    from pprint import pprint

    pprint(get_recommendations())
