import { useState } from "react";

import {
  BrainCircuit,
  Wallet,
  TrendingUp,
  Target,
  Activity,
  Database,
  RefreshCw,
} from "lucide-react";

import StatCard from "../components/StatCard";

import ForecastChart from "../components/charts/ForecastChart";

import { api, hasApiKey } from "../services/api";

export default function Forecasting() {
  const [mode, setMode] = useState("demo");

  const [days, setDays] = useState(30);

  const [result, setResult] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [message, setMessage] = useState("");

  function changeMode(nextMode) {
    setMode(nextMode);
    setResult(null);
    setError("");
    setMessage("");
  }

  async function syncDailyCosts() {
    if (!hasApiKey()) {
      setError("Configure your API key in Settings first.");

      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setResult(null);

    try {
      const response = await api.saveDailyCosts();

      setMessage(
        `${response.records_saved} daily cost ` + "records saved to DynamoDB.",
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function generatePrediction() {
    if (mode === "live" && !hasApiKey()) {
      setError("Configure your API key in Settings first.");

      return;
    }

    setLoading(true);
    setError("");
    setMessage("");
    setResult(null);

    try {
      const response =
        mode === "demo"
          ? await api.getDemoForecast(days)
          : await api.getLiveForecast(days);

      setResult(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function formatCost(value) {
    return `${result.currency} ${Number(value).toFixed(2)}`;
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <BrainCircuit size={34} className="text-purple-400" />

        <h1 className="text-3xl font-bold">AI Cost Forecasting</h1>
      </div>

      <p className="mt-2 text-slate-400">
        Predict future AWS spending using historical data and machine learning.
      </p>

      <div
        className="mt-6 rounded-xl border
        border-slate-800 bg-[#111827] p-6"
      >
        <h2 className="text-lg font-semibold">Forecast Configuration</h2>

        <div className="mt-5 flex flex-wrap gap-3">
          {["demo", "live"].map((item) => (
            <button
              key={item}
              disabled={loading}
              onClick={() => changeMode(item)}
              className={`rounded-lg px-5 py-3 ${
                mode === item ? "bg-purple-600" : "bg-slate-800 text-slate-400"
              }`}
            >
              {item === "demo" ? "Demo Mode" : "Live Mode"}
            </button>
          ))}
        </div>

        <p className="mt-4 text-sm text-slate-400">
          {mode === "demo"
            ? "Uses synthetic data. Predictions do not represent your actual AWS bill."
            : "Uses stored AWS daily costs from DynamoDB."}
        </p>

        <div
          className="mt-6 flex flex-wrap
          items-end gap-4"
        >
          <div>
            <label
              className="block text-sm
              text-slate-400"
            >
              Forecast Period
            </label>

            <select
              disabled={loading}
              value={days}
              onChange={(e) => {
                setDays(Number(e.target.value));
                setResult(null);
              }}
              className="mt-2 rounded-lg border
                border-slate-700 bg-slate-900
                px-4 py-3"
            >
              <option value={7}>Next 7 days</option>

              <option value={15}>Next 15 days</option>

              <option value={30}>Next 30 days</option>
            </select>
          </div>

          {mode === "live" && (
            <button
              disabled={loading}
              onClick={syncDailyCosts}
              className="flex items-center gap-2
                rounded-lg border border-blue-600
                px-5 py-3 text-blue-400"
            >
              <Database size={18} />
              Sync AWS Daily Costs
            </button>
          )}

          <button
            disabled={loading}
            onClick={generatePrediction}
            className="flex items-center gap-2
              rounded-lg bg-purple-600 px-5 py-3"
          >
            {loading ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <BrainCircuit size={18} />
            )}

            {loading ? "Processing..." : "Generate Forecast"}
          </button>
        </div>

        {mode === "live" && (
          <p className="mt-4 text-xs text-slate-500">
            Syncing costs may incur Cost Explorer and DynamoDB charges.
            Generating a live forecast reads existing database records.
          </p>
        )}
      </div>

      {error && (
        <p
          className="mt-4 rounded-lg
          bg-red-950/40 p-4 text-red-400"
        >
          {error}
        </p>
      )}

      {message && (
        <p
          className="mt-4 rounded-lg
          bg-green-950/40 p-4 text-green-400"
        >
          {message}
        </p>
      )}

      {result && (
        <>
          <div
            className="mt-6 rounded-lg border
            border-purple-800 bg-purple-950/30 p-4"
          >
            <p
              className="font-medium
              text-purple-300"
            >
              Selected Model: {result.selected_model}
            </p>

            <p className="mt-2 text-sm text-slate-400">
              Data source:{" "}
              {result.mode === "demo"
                ? "Synthetic demonstration data"
                : "AWS DynamoDB"}
            </p>

            <p className="mt-2 text-sm text-slate-400">
              Forecast: {result.forecast_start_date}
              {" to "}
              {result.forecast_end_date}
            </p>
          </div>

          {result.warnings.map((warning, index) => (
            <p
              key={index}
              className="mt-3 rounded-lg
                bg-yellow-950/40 p-4
                text-sm text-yellow-400"
            >
              {warning}
            </p>
          ))}

          <div
            className="mt-6 grid gap-5
            sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              title="Predicted Total Cost"
              value={formatCost(result.predicted_total_cost)}
              subtitle={`Forecast for ${result.forecast_days} days`}
              icon={Wallet}
              color="text-blue-400"
            />

            <StatCard
              title="Average Daily Cost"
              value={formatCost(result.average_daily_cost)}
              subtitle="Predicted daily spending"
              icon={TrendingUp}
              color="text-green-400"
            />

            <StatCard
              title="Mean Absolute Error"
              value={formatCost(result.mae)}
              subtitle="Held-out evaluation error"
              icon={Target}
              color="text-purple-400"
            />

            <StatCard
              title="Root Mean Squared Error"
              value={formatCost(result.rmse)}
              subtitle="Penalizes larger errors"
              icon={Activity}
              color="text-yellow-400"
            />
          </div>

          <div
            className="mt-6 grid gap-5
            sm:grid-cols-3"
          >
            {[
              ["Historical Days", result.historical_days],
              ["Training Days", result.training_days],
              ["Testing Days", result.testing_days],
            ].map(([label, value]) => (
              <div
                key={label}
                className="rounded-xl border
                  border-slate-800 bg-[#111827] p-5"
              >
                <p className="text-sm text-slate-400">{label}</p>

                <p className="mt-2 text-2xl font-bold">{value}</p>
              </div>
            ))}
          </div>

          <div
            className="mt-6 grid gap-6
            xl:grid-cols-2"
          >
            <ForecastChart result={result} />

            <ForecastChart result={result} evaluation={true} />
          </div>

          <div
            className="mt-6 overflow-x-auto
            rounded-xl border border-slate-800
            bg-[#111827] p-6"
          >
            <h2 className="text-xl font-semibold">Model Comparison</h2>

            <table
              className="mt-5 w-full
              text-left text-sm"
            >
              <thead
                className="bg-slate-800
                text-slate-400"
              >
                <tr>
                  <th className="p-4">Model</th>
                  <th className="p-4">MAE</th>
                  <th className="p-4">RMSE</th>
                </tr>
              </thead>

              <tbody>
                {Object.entries(result.model_comparison).map(
                  ([name, metrics]) => (
                    <tr
                      key={name}
                      className="border-t
                      border-slate-800"
                    >
                      <td className="p-4">{name.replaceAll("_", " ")}</td>

                      <td className="p-4">{metrics.mae.toFixed(4)}</td>

                      <td className="p-4">{metrics.rmse.toFixed(4)}</td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>

          <div
            className="mt-6 overflow-x-auto
            rounded-xl border border-slate-800
            bg-[#111827] p-6"
          >
            <h2 className="text-xl font-semibold">Daily Cost Predictions</h2>

            <table
              className="mt-5 w-full
              text-left text-sm"
            >
              <thead
                className="bg-slate-800
                text-slate-400"
              >
                <tr>
                  <th className="p-4">Date</th>
                  <th className="p-4">Predicted Cost</th>
                </tr>
              </thead>

              <tbody>
                {result.forecast.map((item) => (
                  <tr
                    key={item.date}
                    className="border-t
                      border-slate-800"
                  >
                    <td className="p-4">{item.date}</td>

                    <td
                      className="p-4
                      text-purple-400"
                    >
                      {result.currency} {item.predicted.toFixed(4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="mt-5 text-xs text-slate-500">
            Forecasts are estimates based on historical patterns. Changes in AWS
            resources, pricing, credits or workloads may affect future costs.
          </p>
        </>
      )}
    </div>
  );
}
