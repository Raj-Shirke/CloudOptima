
from fastapi import FastAPI

from resource_inventory import get_s3_inventory

from ec2_inventory import get_ec2_inventory

from ebs_inventory import get_ebs_inventory

from cost_analysis import (
    get_monthly_cost,
    get_service_cost,
    get_historical_cost
)

from cloudwatch_metrics import (
    get_all_ec2_metrics,
    get_cpu_metrics
)

from recommendation_engine import get_recommendations


app = FastAPI(
    title="CloudOptima API",
    description="Intelligent AWS Cost Optimization Platform",
    version="1.0.0"
)


# HOME ENDPOINT

@app.get("/")
def home():

    return {
        "message": "Welcome to CloudOptima",
        "status": "Backend is running"
    }


# RESOURCE INVENTORY

@app.get("/api/inventory/s3")
def s3_inventory():

    return get_s3_inventory()


@app.get("/api/inventory/ec2")
def ec2_inventory():

    return get_ec2_inventory()


@app.get("/api/inventory/ebs")
def ebs_inventory():

    return get_ebs_inventory()


# COST ANALYSIS

@app.get("/api/cost/monthly")
def monthly_cost():

    return get_monthly_cost()


@app.get("/api/cost/services")
def service_cost():

    return get_service_cost()


@app.get("/api/cost/history")
def historical_cost():

    return get_historical_cost()


# CLOUDWATCH MONITORING

@app.get("/api/metrics/ec2")
def ec2_metrics():

    return get_all_ec2_metrics()


@app.get("/api/metrics/ec2/{instance_id}")
def instance_metrics(instance_id: str):

    return get_cpu_metrics(instance_id)


# COST OPTIMIZATION RECOMMENDATIONS

@app.get("/api/recommendations")
def recommendations():

    return get_recommendations()
