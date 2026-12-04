
import logging

from pathlib import Path

from logging.handlers import RotatingFileHandler


BASE_DIR = Path(__file__).resolve().parent

LOG_FILE = BASE_DIR / "cloudoptima.log"


logger = logging.getLogger("cloudoptima")

logger.setLevel(logging.INFO)

logger.propagate = False


if not logger.handlers:

    formatter = logging.Formatter(
        "%(asctime)s | %(levelname)s | %(message)s"
    )

    console_handler = logging.StreamHandler()

    file_handler = RotatingFileHandler(
        LOG_FILE,
        maxBytes=5 * 1024 * 1024,
        backupCount=3,
        encoding="utf-8"
    )

    console_handler.setFormatter(formatter)

    file_handler.setFormatter(formatter)

    logger.addHandler(console_handler)

    logger.addHandler(file_handler)
