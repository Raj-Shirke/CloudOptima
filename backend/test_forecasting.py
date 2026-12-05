
from datetime import date, timedelta

from demo_dataset import generate_demo_dataset

from forecasting_model import (
    forecast_costs
)


def test_demo_forecast():

    records = generate_demo_dataset(90)

    result = forecast_costs(records, 30)

    assert result["historical_days"] == 90

    assert result["training_days"] == 72

    assert result["testing_days"] == 18

    assert len(result["forecast"]) == 30

    assert result["predicted_total_cost"] >= 0

    assert result["mae"] >= 0

    assert result["rmse"] >= 0

    assert result["selected_model"] in [
        "Linear Regression",
        "Recent Mean Baseline"
    ]

    print("Demo forecast test passed")

    print("Selected model:",
          result["selected_model"])

    print("MAE:", result["mae"])

    print("RMSE:", result["rmse"])

    print("Predicted total:",
          result["predicted_total_cost"])


def test_forecast_periods():

    records = generate_demo_dataset(90)

    for days in [7, 15, 30]:

        result = forecast_costs(
            records,
            days
        )

        assert len(result["forecast"]) == days

        print(f"{days}-day forecast passed")


def test_insufficient_data():

    records = generate_demo_dataset(10)

    try:

        forecast_costs(records, 30)

    except ValueError:

        print("Insufficient data test passed")

    else:

        raise AssertionError(
            "Expected ValueError"
        )


def test_zero_cost():

    records = []

    start = date.today() - timedelta(days=90)

    for day in range(90):

        records.append({
            "date": (
                start + timedelta(days=day)
            ).isoformat(),

            "cost": 0,

            "currency": "USD",

            "estimated": False
        })

    result = forecast_costs(records, 30)

    assert result["predicted_total_cost"] == 0

    assert len(result["warnings"]) > 0

    print("Zero cost test passed")


def test_missing_dates():

    records = generate_demo_dataset(90)

    del records[20]

    try:

        forecast_costs(records, 30)

    except ValueError:

        print("Missing dates test passed")

    else:

        raise AssertionError(
            "Expected ValueError"
        )


if __name__ == "__main__":

    test_demo_forecast()

    test_forecast_periods()

    test_insufficient_data()

    test_zero_cost()

    test_missing_dates()

    print("\nAll forecasting tests passed!")
