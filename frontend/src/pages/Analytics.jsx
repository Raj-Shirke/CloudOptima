import { useState } from "react";

import { RefreshCw, BarChart3, Database, FlaskConical } from "lucide-react";

import { api, hasApiKey } from "../services/api";
import { demoData } from "../data/demoData";

import CostTrendChart from "../components/charts/CostTrendChart";
import ServiceCostChart from "../components/charts/ServiceCostChart";
import CPUChart from "../components/charts/CPUChart";
import PriorityChart from "../components/charts/PriorityChart";

export default function Analytics() {
  const [mode, setMode] = useState("demo");
  const [data, setData] = useState(demoData);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const [months, setMonths] = useState(6);
  const [lastUpdated, setLastUpdated] = useState(null);

  function changeMode(nextMode) {
    setMode(nextMode);
    setErrors([]);
    setLastUpdated(null);

    if (nextMode === "demo") {
      setData(demoData);
    } else {
      setData({});
    }
  }

  async function loadLiveData() {
    if (!hasApiKey()) {
      setErrors(["Configure your API key in Settings first."]);
      return;
    }

    setLoading(true);
    setErrors([]);
    setData({});
    setLastUpdated(null);

    const requests = [
      ["history", api.getCostHistory, "history"],
      ["services", api.getServiceCosts, "services"],
      ["instances", api.getMetrics, "instances"],
      ["recommendations", api.getRecommendations, null],
    ];

    try {
      const results = await Promise.allSettled(
        requests.map(([, request]) => request()),
      );

      const nextData = {};
      const nextErrors = [];

      results.forEach((result, index) => {
        const [name, , key] = requests[index];

        if (result.status === "fulfilled") {
          nextData[name] = key ? result.value[key] : result.value;
        } else {
          nextErrors.push(`${name}: ${result.reason.message}`);
        }
      });

      setData(nextData);
      setErrors(nextErrors);

      if (Object.keys(nextData).length > 0) {
        setLastUpdated(new Date().toLocaleString());
      }
    } finally {
      setLoading(false);
    }
  }

  const filteredHistory = [...(data.history || [])]
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-months);

  return (
    <div>
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-3">
            <BarChart3 size={30} className="text-blue-400" />

            <h1 className="text-3xl font-bold">Cloud Analytics</h1>
          </div>

          <p className="mt-2 text-slate-400">
            Visualize AWS spending, resource performance and optimization
            opportunities.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            disabled={loading}
            onClick={() => changeMode("demo")}
            className={`flex items-center gap-2
              rounded-lg px-4 py-3 ${
                mode === "demo"
                  ? "bg-purple-600"
                  : "bg-slate-800 text-slate-400"
              }`}
          >
            <FlaskConical size={18} />
            Demo Mode
          </button>

          <button
            disabled={loading}
            onClick={() => changeMode("live")}
            className={`flex items-center gap-2
              rounded-lg px-4 py-3 ${
                mode === "live" ? "bg-blue-600" : "bg-slate-800 text-slate-400"
              }`}
          >
            <Database size={18} />
            Live Mode
          </button>
        </div>
      </div>

      {mode === "demo" && (
        <div
          className="mt-6 rounded-lg border
          border-purple-800 bg-purple-950/30 p-4
          text-sm text-purple-300"
        >
          Demo Mode: All displayed values are synthetic. No AWS API requests are
          being made.
        </div>
      )}

      {mode === "live" && (
        <div
          className="mt-6 rounded-lg border
          border-blue-900 bg-blue-950/30 p-4"
        >
          <p className="text-sm text-blue-300">
            Live Mode uses your actual AWS account. Cost Explorer API requests
            may incur charges.
          </p>

          <button
            disabled={loading}
            onClick={loadLiveData}
            className="mt-4 flex items-center gap-2
              rounded-lg bg-blue-600 px-4 py-3"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />

            {loading ? "Loading..." : "Load Live Data"}
          </button>
        </div>
      )}

      {errors.map((error, index) => (
        <p
          key={index}
          className="mt-3 rounded-lg bg-red-950/40
            p-3 text-sm text-red-400"
        >
          {error}
        </p>
      ))}

      <div
        className="mt-6 flex flex-wrap items-center
        justify-between gap-4"
      >
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-400">Cost history:</span>

          <select
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="rounded-lg border border-slate-700
              bg-slate-900 px-4 py-2 text-sm"
          >
            <option value={3}>Last 3 months</option>
            <option value={6}>Last 6 months</option>
          </select>
        </div>

        {lastUpdated && (
          <p className="text-xs text-slate-500">Last fetched: {lastUpdated}</p>
        )}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <CostTrendChart history={filteredHistory} />

        <ServiceCostChart services={data.services || []} />

        <CPUChart instances={data.instances || []} />

        <PriorityChart recommendations={data.recommendations} />
      </div>
    </div>
  );
}
