
from fastapi import Request

from fastapi.responses import JSONResponse

from botocore.exceptions import (
    ClientError,
    NoCredentialsError,
    BotoCoreError
)

from logger_config import logger


async def aws_client_error_handler(
    request: Request,
    exc: ClientError
):

    error_code = exc.response.get(
        "Error", {}
    ).get("Code", "Unknown")

    logger.error(
        "AWS service error: %s",
        error_code
    )

    temporary_errors = {
        "ExpiredToken",
        "ExpiredTokenException",
        "Throttling",
        "ThrottlingException",
        "RequestLimitExceeded"
    }

    status_code = (
        503 if error_code in temporary_errors
        else 502
    )

    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "error": "AWS_SERVICE_ERROR",
            "message": (
                "Unable to retrieve AWS data. "
                "Check authentication and permissions."
            )
        }
    )


async def credentials_error_handler(
    request: Request,
    exc: NoCredentialsError
):

    logger.error("AWS credentials unavailable")

    return JSONResponse(
        status_code=503,
        content={
            "success": False,
            "error": "AWS_AUTHENTICATION_ERROR",
            "message": "AWS authentication is unavailable."
        }
    )


async def boto_error_handler(
    request: Request,
    exc: BotoCoreError
):

    logger.error(
        "AWS SDK error: %s",
        type(exc).__name__
    )

    return JSONResponse(
        status_code=503,
        content={
            "success": False,
            "error": "AWS_CONNECTION_ERROR",
            "message": "Unable to connect to AWS."
        }
    )


async def general_error_handler(
    request: Request,
    exc: Exception
):

    logger.error(
        "Unexpected error: %s",
        type(exc).__name__
    )

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": "INTERNAL_SERVER_ERROR",
            "message": "An unexpected error occurred."
        }
    )
