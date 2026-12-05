
import os

from pathlib import Path
from dotenv import load_dotenv


BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")


APP_NAME = os.getenv("APP_NAME", "CloudOptima API")

APP_VERSION = os.getenv("APP_VERSION", "1.0.0")

APP_ENV = os.getenv("APP_ENV", "development")

AWS_PROFILE = os.getenv("AWS_PROFILE")

AWS_REGION = os.getenv("AWS_REGION", "ap-southeast-2")

API_KEY = os.getenv("API_KEY")

DYNAMODB_TABLE = os.getenv("DYNAMODB_TABLE", "CloudOptima")

FRONTEND_URL = os.getenv(
    "FRONTEND_URL",
    "http://localhost:5173"
)


if not API_KEY or len(API_KEY) < 32:

    raise RuntimeError(
        "A secure API_KEY must be configured."
    )
