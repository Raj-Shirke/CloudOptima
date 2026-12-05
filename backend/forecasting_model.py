
import numpy as np
import pandas as pd

from sklearn.linear_model import LinearRegression

from sklearn.metrics import (
    mean_absolute_error,
    mean_squared_error
)


def prepare_dataset(records):

    if not records:
        raise ValueError(
            "No historical cost records available."
        )

    df = pd.DataFrame(records)

    df["date"] = pd.to_datetime(
        df["date"],
        errors="coerce"
    )

    df["cost"] = pd.to_numeric(
        df["cost"],
        errors="coerce"
    )

    # Exclude estimated billing records
    if "estimated" in df.columns:
        df = df[df["estimated"] == False]

    df = df.dropna(
        subset=["date", "cost", "currency"]
    )

    df = df[np.isfinite(df["cost"])]

    df = (
        df.sort_values("date")
        .drop_duplicates(
            subset=["date"],
            keep="last"
        )
        .reset_index(drop=True)
    )

    if len(df) < 30:
        raise ValueError(
            "At least 30 valid daily cost "
            "records are required."
        )

    if df["currency"].nunique() != 1:
        raise ValueError(
            "Mixed currencies are not supported."
        )

    if (df["cost"] < 0).any():
        raise ValueError(
            "Negative billing adjustments detected. "
            "This non-negative forecasting model "
            "does not support them."
        )

    expected_dates = pd.date_range(
        start=df["date"].min(),
        end=df["date"].max(),
        freq="D"
    )

    if len(expected_dates) != len(df):
        raise ValueError(
            "Historical dates contain gaps. "
            "Refresh your daily cost records."
        )

    df["day_number"] = (
        df["date"] - df["date"].min()
    ).dt.days

    return df


def calculate_metrics(actual, predicted):

    return {
        "mae": float(
            mean_absolute_error(
                actual,
                predicted
            )
        ),
        "rmse": float(
            np.sqrt(
                mean_squared_error(
                    actual,
                    predicted
                )
            )
        )
    }


def forecast_costs(records, forecast_days=30):

    if forecast_days not in [7, 15, 30]:
        raise ValueError(
            "Forecast days must be 7, 15 or 30."
        )

    df = prepare_dataset(records)

    currency = str(df["currency"].iloc[0])

    split_index = int(len(df) * 0.8)

    train = df.iloc[:split_index]
    test = df.iloc[split_index:]

    X_train = train[["day_number"]]
    y_train = train["cost"]

    X_test = test[["day_number"]]
    y_test = test["cost"]

    # Model 1: Linear Regression
    model = LinearRegression()

    model.fit(X_train, y_train)

    regression_predictions = np.maximum(
        model.predict(X_test),
        0
    )

    regression_metrics = calculate_metrics(
        y_test,
        regression_predictions
    )

    # Model 2: Recent Mean Baseline
    baseline_value = float(
        y_train.tail(7).mean()
    )

    baseline_predictions = np.full(
        len(test),
        baseline_value
    )

    baseline_metrics = calculate_metrics(
        y_test,
        baseline_predictions
    )

    # Select model using testing MAE
    if (
        regression_metrics["mae"]
        < baseline_metrics["mae"]
    ):

        selected_model = "Linear Regression"

        selected_metrics = regression_metrics

        test_predictions = regression_predictions

    else:

        selected_model = "Recent Mean Baseline"

        selected_metrics = baseline_metrics

        test_predictions = baseline_predictions

    # Generate future dates
    last_day = int(
        df["day_number"].iloc[-1]
    )

    last_date = df["date"].iloc[-1]

    future_dates = pd.date_range(
        start=last_date + pd.Timedelta(days=1),
        periods=forecast_days,
        freq="D"
    )

    future_X = pd.DataFrame({
        "day_number": np.arange(
            last_day + 1,
            last_day + forecast_days + 1
        )
    })

    # Refit selected model on all observations
    if selected_model == "Linear Regression":

        model.fit(
            df[["day_number"]],
            df["cost"]
        )

        future_predictions = np.maximum(
            model.predict(future_X),
            0
        )

    else:

        recent_mean = float(
            df["cost"].tail(7).mean()
        )

        future_predictions = np.full(
            forecast_days,
            recent_mean
        )

    historical_data = []

    for _, row in df.iterrows():

        historical_data.append({
            "date": row["date"].strftime(
                "%Y-%m-%d"
            ),
            "actual": round(
                float(row["cost"]), 4
            )
        })

    evaluation_data = []

    for index, (_, row) in enumerate(
        test.iterrows()
    ):

        evaluation_data.append({
            "date": row["date"].strftime(
                "%Y-%m-%d"
            ),
            "actual": round(
                float(row["cost"]), 4
            ),
            "predicted": round(
                float(test_predictions[index]), 4
            )
        })

    forecast_data = []

    for day, prediction in zip(
        future_dates,
        future_predictions
    ):

        forecast_data.append({
            "date": day.strftime("%Y-%m-%d"),
            "predicted": round(
                float(prediction), 4
            )
        })

    total_prediction = sum(
        item["predicted"]
        for item in forecast_data
    )

    warnings = []

    if df["cost"].nunique() == 1:

        warnings.append(
            "Historical costs are constant. "
            "The forecast cannot learn changes "
            "in spending."
        )

    if len(df) < 60:

        warnings.append(
            "Limited historical data. "
            "Forecast reliability may be low."
        )

    return {
        "selected_model": selected_model,
        "currency": currency,
        "historical_days": len(df),
        "training_days": len(train),
        "testing_days": len(test),
        "forecast_days": forecast_days,

        "historical_end_date":
            last_date.strftime("%Y-%m-%d"),

        "forecast_start_date":
            future_dates[0].strftime("%Y-%m-%d"),

        "forecast_end_date":
            future_dates[-1].strftime("%Y-%m-%d"),

        "predicted_total_cost": round(
            total_prediction, 4
        ),

        "average_daily_cost": round(
            total_prediction / forecast_days, 4
        ),

        "mae": round(
            selected_metrics["mae"], 4
        ),

        "rmse": round(
            selected_metrics["rmse"], 4
        ),

        "model_comparison": {
            "linear_regression": regression_metrics,
            "recent_mean_baseline": baseline_metrics
        },

        "history": historical_data,
        "evaluation": evaluation_data,
        "forecast": forecast_data,
        "warnings": warnings
    }
