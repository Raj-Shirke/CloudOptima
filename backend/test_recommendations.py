
from recommendation_engine import (
    classify_cpu,
    analyze_ebs,
    analyze_ec2,
    analyze_cpu,
    build_recommendations
)

from pprint import pprint


# SAMPLE EBS DATA

sample_volumes = [
    {
        "volume_id": "vol-test001",
        "size_gib": 30,
        "status": "available"
    },
    {
        "volume_id": "vol-test002",
        "size_gib": 50,
        "status": "in-use"
    },
    {
        "volume_id": "vol-test003",
        "size_gib": 150,
        "status": "available"
    }
]


# SAMPLE EC2 DATA

sample_instances = [
    {
        "instance_id": "i-test001",
        "instance_type": "t3.micro",
        "status": "running"
    },
    {
        "instance_id": "i-test002",
        "instance_type": "t3.medium",
        "status": "stopped"
    },
    {
        "instance_id": "i-test003",
        "instance_type": "t3.large",
        "status": "terminated"
    },
    {
        "instance_id": "i-test004",
        "instance_type": "t3.small",
        "status": "stopped"
    }
]


# SAMPLE CLOUDWATCH DATA

sample_metrics = [
    {
        "instance_id": "i-cpu001",
        "average_cpu": 5,
        "maximum_cpu": 20,
        "datapoints": 168
    },
    {
        "instance_id": "i-cpu002",
        "average_cpu": 45,
        "maximum_cpu": 65,
        "datapoints": 168
    },
    {
        "instance_id": "i-cpu003",
        "average_cpu": 85,
        "maximum_cpu": 95,
        "datapoints": 168
    },
    {
        "instance_id": "i-cpu004",
        "average_cpu": None,
        "maximum_cpu": None,
        "datapoints": 0
    },
    {
        "instance_id": "i-cpu005",
        "average_cpu": 5,
        "maximum_cpu": 95,
        "datapoints": 168
    },
    {
        "instance_id": "i-cpu006",
        "average_cpu": 4,
        "maximum_cpu": 15,
        "datapoints": 50
    }
]


# TEST CPU CLASSIFICATION

assert classify_cpu(5) == "Underutilized"
assert classify_cpu(45) == "Normal"
assert classify_cpu(85) == "High utilization"
assert classify_cpu(None) == "Unknown"

assert classify_cpu(10) == "Normal"
assert classify_cpu(70) == "High utilization"

print("CPU classification tests passed!")


# TEST EBS OPTIMIZATION

ebs_results = analyze_ebs(sample_volumes)

assert len(ebs_results) == 2

assert ebs_results[0]["issue"] == "Unattached EBS volume"

assert ebs_results[1]["issue"] == "Large unattached EBS volume"

print("EBS optimization tests passed!")


# TEST EC2 OPTIMIZATION

ec2_results = analyze_ec2(sample_instances)

assert len(ec2_results) == 2

assert ec2_results[0]["resource_id"] == "i-test002"

assert ec2_results[1]["resource_id"] == "i-test004"

print("EC2 optimization tests passed!")


# TEST CLOUDWATCH OPTIMIZATION

cpu_results = analyze_cpu(sample_metrics)

assert len(cpu_results) == 4

assert cpu_results[0]["priority"] == "Medium"

assert cpu_results[1]["priority"] == "Low"

assert cpu_results[2]["priority"] == "Informational"

assert cpu_results[3]["priority"] == "Informational"

print("CloudWatch optimization tests passed!")


# TEST COMPLETE RECOMMENDATION ENGINE

result = build_recommendations(
    sample_volumes,
    sample_instances,
    sample_metrics
)

assert result["total_recommendations"] == 8

assert result["high_priority"] == 2

assert result["medium_priority"] == 3

assert result["low_priority"] == 1

assert result["informational"] == 2


# TEST PRIORITY SORTING

assert [
    r["priority"]
    for r in result["recommendations"]
] == [
    "High",
    "High",
    "Medium",
    "Medium",
    "Medium",
    "Low",
    "Informational",
    "Informational"
]


# TEST EMPTY AWS ACCOUNT

empty_result = build_recommendations([], [], [])

assert empty_result["total_recommendations"] == 0

assert empty_result["recommendations"] == []


print("Recommendation engine tests passed!")

print("\nAll tests passed successfully!\n")

pprint(result)
