
from datetime import date

from demo_dataset import generate_demo_dataset
from daily_cost import get_saved_daily_cost
from forecasting_model import forecast_costs


def generate_forecast(
    mode="demo",
    days=30
):

    if mode == "demo":

        records = generate_demo_dataset(90)

        source = "synthetic_demo"

    elif mode == "live":

        result = get_saved_daily_cost(90)

        records = result["history"]

        source = "aws_dynamodb"

    else:

        raise ValueError(
            "Mode must be demo or live."
        )

    result = forecast_costs(
        records,
        forecast_days=days
    )

    result["mode"] = mode

    result["data_source"] = source

    if mode == "live":

        last_date = date.fromisoformat(
            result["historical_end_date"]
        )

        data_age = (
            date.today() - last_date
        ).days

        result["data_age_days"] = data_age

        if data_age > 3:

            result["warnings"].append(
                "Stored billing data may be stale. "
                "Refresh daily costs before relying "
                "on this forecast."
            )

    return result
