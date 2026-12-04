
from aws_config import get_client
from ec2_inventory import get_ec2_inventory
from cachetools import TTLCache, cached
from threading import RLock
from datetime import datetime, timedelta, timezone
from statistics import mean


metrics_cache = TTLCache(maxsize=100, ttl=3600)
metrics_lock = RLock()


@cached(cache=metrics_cache, lock=metrics_lock)
def get_cpu_metrics(instance_id):

    cloudwatch = get_client("cloudwatch")

    end_time = datetime.now(timezone.utc)
    start_time = end_time - timedelta(days=7)

    response = cloudwatch.get_metric_statistics(
        Namespace="AWS/EC2",

        MetricName="CPUUtilization",

        Dimensions=[
            {
                "Name": "InstanceId",
                "Value": instance_id
            }
        ],

        StartTime=start_time,
        EndTime=end_time,

        Period=3600,

        Statistics=["Average", "Maximum"],

        Unit="Percent"
    )

    datapoints = response["Datapoints"]

    if not datapoints:
        return {
            "instance_id": instance_id,
            "average_cpu": None,
            "maximum_cpu": None,
            "datapoints": 0,
            "status": "No metric data available"
        }

    average_cpu = mean(
        point["Average"] for point in datapoints
    )

    maximum_cpu = max(
        point["Maximum"] for point in datapoints
    )

    return {
        "instance_id": instance_id,
        "average_cpu": round(average_cpu, 2),
        "maximum_cpu": round(maximum_cpu, 2),
        "datapoints": len(datapoints),
        "status": "Available"
    }


@cached(cache=metrics_cache, lock=metrics_lock)
def get_all_ec2_metrics():

    inventory = get_ec2_inventory()

    metrics = []

    for instance in inventory["instances"]:

        if instance["status"] == "running":

            cpu_data = get_cpu_metrics(
                instance["instance_id"]
            )

            metrics.append({
                "instance_type": instance["instance_type"],
                **cpu_data
            })

    return {
        "total_monitored_instances": len(metrics),
        "monitoring_period_days": 7,
        "instances": metrics
    }


if __name__ == "__main__":
    print(get_all_ec2_metrics())
