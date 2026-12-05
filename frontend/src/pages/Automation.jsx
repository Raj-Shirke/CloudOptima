import { useState } from "react";

import {
  Zap,
  Bell,
  Activity,
  MailCheck,
  RefreshCw,
  Clock,
  AlertCircle,
} from "lucide-react";

import { api, hasApiKey } from "../services/api";

export default function Automation() {
  const [mode, setMode] = useState("demo");

  const [alerts, setAlerts] = useState([]);

  const [executions, setExecutions] = useState([]);

  const [loading, setLoading] = useState(false);

  const [loaded, setLoaded] = useState(false);

  const [error, setError] = useState("");

  function changeMode(newMode) {
    setMode(newMode);

    setAlerts([]);

    setExecutions([]);

    setLoaded(false);

    setError("");
  }

  async function loadData() {
    if (!hasApiKey()) {
      setError("Please configure your API key in Settings.");

      return;
    }

    setLoading(true);

    setError("");

    try {
      const [alertData, historyData] = await Promise.all([
        api.getAlerts(mode),
        api.getAutomationHistory(mode),
      ]);

      setAlerts(alertData.alerts || []);

      setExecutions(historyData.executions || []);

      setLoaded(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const sentAlerts = alerts.filter((alert) => alert.status === "SENT").length;

  function formatDate(value) {
    if (!value) return "—";

    return new Date(value).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
    });
  }

  function formatCost(value) {
    const number = Number(value);

    return Number.isFinite(number) ? number.toFixed(2) : "—";
  }

  const stats = [
    {
      title: "Recent Executions",
      value: executions.length,
      icon: Activity,
      color: "text-blue-400",
      background: "bg-blue-500/10",
    },
    {
      title: "Recent Cost Alerts",
      value: alerts.length,
      icon: Bell,
      color: "text-yellow-400",
      background: "bg-yellow-500/10",
    },
    {
      title: "SNS Published",
      value: sentAlerts,
      icon: MailCheck,
      color: "text-green-400",
      background: "bg-green-500/10",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}

      <div
        className="flex flex-wrap
                items-center justify-between gap-4"
      >
        <div>
          <h1
            className="text-3xl
                        font-bold text-white"
          >
            Cloud Automation
          </h1>

          <p className="text-slate-400 mt-2">
            Monitor automated AWS cost collection and email alerts.
          </p>
        </div>

        <div
          className="bg-blue-500/10
                    p-4 rounded-xl"
        >
          <Zap className="text-blue-400" size={30} />
        </div>
      </div>

      {/* Mode Selection */}

      <div
        className="bg-slate-900 border
                border-slate-800 rounded-xl p-5"
      >
        <div
          className="flex flex-wrap
                    items-center gap-3"
        >
          {["demo", "live"].map((item) => (
            <button
              key={item}
              disabled={loading}
              onClick={() => changeMode(item)}
              className={`px-5 py-2
                                rounded-lg font-medium
                                disabled:opacity-50
                                ${
                                  mode === item
                                    ? "bg-blue-600 text-white"
                                    : "bg-slate-800 text-slate-400"
                                }`}
            >
              {item === "demo" ? "Demo Mode" : "Live Mode"}
            </button>
          ))}

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center
                            gap-2 px-5 py-2 rounded-lg
                            bg-blue-600 hover:bg-blue-700
                            text-white disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />

            {loading ? "Loading..." : "Load Automation History"}
          </button>
        </div>

        <p
          className="text-sm
                    text-slate-400 mt-4"
        >
          {mode === "demo"
            ? "Displaying synthetic test records."
            : "Displaying actual AWS automation records."}
        </p>
      </div>

      {/* Information Banner */}

      <div
        className="flex items-center gap-3
                bg-blue-500/10 border border-blue-500/20
                rounded-xl p-4 text-blue-300"
      >
        <Clock size={20} className="shrink-0" />

        <p className="text-sm">
          Automation is configured for 9:00 AM IST daily. Manage the schedule
          and spending threshold through the AWS Console.
        </p>
      </div>

      {/* Error Message */}

      {error && (
        <div
          className="flex items-center gap-3
                    bg-red-500/10 border border-red-500/30
                    rounded-xl p-4 text-red-400"
        >
          <AlertCircle size={20} />

          {error}
        </div>
      )}

      {/* Statistics */}

      <div
        className="grid grid-cols-1
                md:grid-cols-3 gap-5"
      >
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="bg-slate-900 border
                                border-slate-800 rounded-xl p-5"
            >
              <div
                className="flex
                                items-center justify-between"
              >
                <p className="text-slate-400">{stat.title}</p>

                <div
                  className={`${stat.background}
                                    p-3 rounded-lg`}
                >
                  <Icon size={22} className={stat.color} />
                </div>
              </div>

              <h2
                className="text-3xl
                                font-bold text-white mt-4"
              >
                {loaded ? stat.value : "—"}
              </h2>
            </div>
          );
        })}
      </div>

      {/* Execution History */}

      <div
        className="bg-slate-900 border
                border-slate-800 rounded-xl p-5"
      >
        <h2
          className="text-xl font-semibold
                    text-white mb-5"
        >
          Automation Execution History
        </h2>

        {!loaded ? (
          <p
            className="text-slate-400 py-8
                        text-center"
          >
            Load automation history to view execution records.
          </p>
        ) : executions.length === 0 ? (
          <p
            className="text-slate-400 py-8
                        text-center"
          >
            No automation executions found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table
              className="w-full
                            text-left text-sm"
            >
              <thead
                className="text-slate-400
                                border-b border-slate-700"
              >
                <tr>
                  <th className="p-3">Executed At (IST)</th>

                  <th className="p-3">Records Saved</th>

                  <th className="p-3">Alert Result</th>

                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {executions.map((run) => (
                  <tr
                    key={run.SK}
                    className="border-b
                                            border-slate-800
                                            text-slate-300"
                  >
                    <td className="p-3">{formatDate(run.executed_at)}</td>

                    <td className="p-3">{run.records_saved}</td>

                    <td className="p-3">{run.alert_status}</td>

                    <td className="p-3">
                      <span
                        className={
                          run.status === "SUCCESS"
                            ? "text-green-400"
                            : "text-red-400"
                        }
                      >
                        {run.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cost Alert History */}

      <div
        className="bg-slate-900 border
                border-slate-800 rounded-xl p-5"
      >
        <h2
          className="text-xl font-semibold
                    text-white mb-5"
        >
          Cost Alert History
        </h2>

        {!loaded ? (
          <p
            className="text-slate-400 py-8
                        text-center"
          >
            Load automation history to view cost alerts.
          </p>
        ) : alerts.length === 0 ? (
          <p
            className="text-slate-400 py-8
                        text-center"
          >
            No cost alerts found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table
              className="w-full
                            text-left text-sm"
            >
              <thead
                className="text-slate-400
                                border-b border-slate-700"
              >
                <tr>
                  <th className="p-3">Date</th>

                  <th className="p-3">Daily Cost</th>

                  <th className="p-3">Threshold</th>

                  <th className="p-3">Estimated</th>

                  <th className="p-3">Status</th>
                </tr>
              </thead>

              <tbody>
                {alerts.map((alert) => (
                  <tr
                    key={alert.SK}
                    className="border-b
                                            border-slate-800
                                            text-slate-300"
                  >
                    <td className="p-3">{alert.date}</td>

                    <td
                      className="p-3
                                            text-yellow-400"
                    >
                      {alert.currency} {formatCost(alert.cost)}
                    </td>

                    <td className="p-3">
                      {alert.currency} {formatCost(alert.threshold)}
                    </td>

                    <td className="p-3">{alert.estimated ? "Yes" : "No"}</td>

                    <td className="p-3">
                      <span
                        className={
                          alert.status === "SENT"
                            ? "text-green-400"
                            : alert.status === "FAILED"
                              ? "text-red-400"
                              : "text-yellow-400"
                        }
                      >
                        {alert.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
