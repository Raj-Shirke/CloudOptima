
import time

from typing import Literal

from automation_service import (
    get_alert_history,
    get_automation_history
)


from fastapi import HTTPException, Query
from daily_cost import (
    save_daily_cost_history,
    get_saved_daily_cost
)

from forecasting_service import generate_forecast



from fastapi import Query

from dynamodb_config import check_dynamodb_connection

from snapshot_service import (
    save_cost_history,
    save_service_snapshot,
    save_inventory_snapshot,
    save_recommendation_snapshot,
    get_saved_cost_history,
    get_saved_inventory,
    get_saved_recommendations,
    get_saved_service_costs
)


from fastapi import FastAPI, Depends, Request

from fastapi.middleware.cors import CORSMiddleware

from botocore.exceptions import (
    ClientError,
    NoCredentialsError,
    BotoCoreError
)

from settings import (
    APP_NAME,
    APP_VERSION,
    APP_ENV,
    FRONTEND_URL
)

from security import verify_api_key

from logger_config import logger

from error_handler import (
    aws_client_error_handler,
    credentials_error_handler,
    boto_error_handler,
    general_error_handler
)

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
    title=APP_NAME,
    description="Intelligent AWS Cost Optimization Platform",
    version=APP_VERSION
)


# CORS CONFIGURATION


app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_URL],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["X-API-Key", "Content-Type"]
)



# ERROR HANDLERS

app.add_exception_handler(
    ClientError,
    aws_client_error_handler
)

app.add_exception_handler(
    NoCredentialsError,
    credentials_error_handler
)

app.add_exception_handler(
    BotoCoreError,
    boto_error_handler
)

app.add_exception_handler(
    Exception,
    general_error_handler
)


# REQUEST LOGGING

@app.middleware("http")
async def log_requests(
    request: Request,
    call_next
):

    start_time = time.perf_counter()

    response = await call_next(request)

    duration = time.perf_counter() - start_time

    log_level = (
        "warning"
        if response.status_code >= 400
        else "info"
    )

    getattr(logger, log_level)(
        "%s | %s | %s | %.3fs",
        request.method,
        request.url.path,
        response.status_code,
        duration
    )

    return response


# PUBLIC ENDPOINTS

@app.get("/")
def home():

    return {
        "message": "Welcome to CloudOptima",
        "status": "Backend is running"
    }


@app.get("/health")
def health():

    return {
        "status": "healthy",
        "application": APP_NAME,
        "version": APP_VERSION,
        "environment": APP_ENV
    }


# PROTECTED ENDPOINTS

@app.get(
    "/api/inventory/s3",
    dependencies=[Depends(verify_api_key)]
)
def s3_inventory():

    return get_s3_inventory()


@app.get(
    "/api/inventory/ec2",
    dependencies=[Depends(verify_api_key)]
)
def ec2_inventory():

    return get_ec2_inventory()


@app.get(
    "/api/inventory/ebs",
    dependencies=[Depends(verify_api_key)]
)
def ebs_inventory():

    return get_ebs_inventory()


@app.get(
    "/api/cost/monthly",
    dependencies=[Depends(verify_api_key)]
)
def monthly_cost():

    return get_monthly_cost()


@app.get(
    "/api/cost/services",
    dependencies=[Depends(verify_api_key)]
)
def service_cost():

    return get_service_cost()


@app.get(
    "/api/cost/history",
    dependencies=[Depends(verify_api_key)]
)
def historical_cost():

    return get_historical_cost()


@app.get(
    "/api/metrics/ec2",
    dependencies=[Depends(verify_api_key)]
)
def ec2_metrics():

    return get_all_ec2_metrics()


@app.get(
    "/api/metrics/ec2/{instance_id}",
    dependencies=[Depends(verify_api_key)]
)
def instance_metrics(instance_id: str):

    return get_cpu_metrics(instance_id)


@app.get(
    "/api/recommendations",
    dependencies=[Depends(verify_api_key)]
)
def recommendations():

    return get_recommendations()


@app.get(
    "/api/database/status",
    dependencies=[Depends(verify_api_key)]
)
def database_status():

    return check_dynamodb_connection()


@app.post(
    "/api/database/cost/save",
    dependencies=[Depends(verify_api_key)]
)
def store_cost_history():

    return save_cost_history()


@app.post(
    "/api/database/services/save",
    dependencies=[Depends(verify_api_key)]
)
def store_service_costs():

    return save_service_snapshot()


@app.post(
    "/api/database/inventory/save",
    dependencies=[Depends(verify_api_key)]
)
def store_inventory():

    return save_inventory_snapshot()


@app.post(
    "/api/database/recommendations/save",
    dependencies=[Depends(verify_api_key)]
)
def store_recommendations():

    return save_recommendation_snapshot()


@app.get(
    "/api/database/cost/history",
    dependencies=[Depends(verify_api_key)]
)
def stored_cost_history(
    limit: int = Query(default=12, ge=1, le=100)
):

    return get_saved_cost_history(limit)


@app.get(
    "/api/database/services",
    dependencies=[Depends(verify_api_key)]
)
def stored_service_costs(
    limit: int = Query(default=20, ge=1, le=100)
):

    return get_saved_service_costs(limit)


@app.get(
    "/api/database/inventory",
    dependencies=[Depends(verify_api_key)]
)
def stored_inventory(
    limit: int = Query(default=20, ge=1, le=100)
):

    return get_saved_inventory(limit)


@app.get(
    "/api/database/recommendations",
    dependencies=[Depends(verify_api_key)]
)
def stored_recommendations(
    limit: int = Query(default=20, ge=1, le=100)
):

    return get_saved_recommendations(limit)


@app.post(
    "/api/forecast/daily-cost/save",
    dependencies=[Depends(verify_api_key)]
)
def store_daily_costs():

    return save_daily_cost_history()


@app.get(
    "/api/forecast/daily-cost",
    dependencies=[Depends(verify_api_key)]
)
def stored_daily_costs():

    return get_saved_daily_cost(90)



@app.get("/api/forecast/demo")
def demo_forecast(
    days: int = Query(default=30)
):

    if days not in [7, 15, 30]:
        raise HTTPException(
            status_code=422,
            detail="Forecast days must be 7, 15 or 30."
        )

    try:

        return generate_forecast(
            mode="demo",
            days=days
        )

    except ValueError as error:

        raise HTTPException(
            status_code=422,
            detail=str(error)
        )


@app.get(
    "/api/forecast/live",
    dependencies=[Depends(verify_api_key)]
)
def live_forecast(
    days: int = Query(default=30)
):

    if days not in [7, 15, 30]:
        raise HTTPException(
            status_code=422,
            detail="Forecast days must be 7, 15 or 30."
        )

    try:

        return generate_forecast(
            mode="live",
            days=days
        )

    except ValueError as error:

        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

@app.get(
    "/api/automation/alerts",
    dependencies=[Depends(verify_api_key)]
)
def automation_alerts(
    mode: Literal["demo", "live"] = "live",
    limit: int = Query(default=20, ge=1, le=100)
):

    return get_alert_history(mode, limit)

@app.get(
    "/api/automation/history",
    dependencies=[Depends(verify_api_key)]
)
def automation_history(
    mode: Literal["demo", "live"] = "live",
    limit: int = Query(default=20, ge=1, le=100)
):

    return get_automation_history(mode, limit)