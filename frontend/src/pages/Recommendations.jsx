import { useState } from "react";
import { Lightbulb, CheckCircle } from "lucide-react";

import { api } from "../services/api";

const priorityColors = {
  High: "text-red-400 bg-red-500/10",
  Medium: "text-yellow-400 bg-yellow-500/10",
  Low: "text-green-400 bg-green-500/10",
  Informational: "text-blue-400 bg-blue-500/10",
};

export default function Recommendations() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadRecommendations() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      setResult(await api.getRecommendations());
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Recommendations</h1>

      <p className="mt-2 text-slate-400">
        Identify potential AWS optimization opportunities.
      </p>

      <button
        onClick={loadRecommendations}
        disabled={loading}
        className="mt-6 rounded-lg bg-blue-600 px-5 py-3"
      >
        {loading ? "Analyzing..." : "Analyze Resources"}
      </button>

      {error && <p className="mt-4 text-red-400">{error}</p>}

      {result && (
        <p className="mt-6 text-slate-400">
          Total recommendations: {result.total_recommendations}
        </p>
      )}

      <div className="mt-5 space-y-4">
        {result?.recommendations.map((item, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-800
              bg-[#111827] p-6"
          >
            <div
              className="flex flex-wrap items-center
              justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <Lightbulb className="text-yellow-400" />

                <h2 className="font-semibold">{item.issue}</h2>
              </div>

              <span
                className={`rounded-md px-3 py-1 text-sm
                ${priorityColors[item.priority] || ""}`}
              >
                {item.priority}
              </span>
            </div>

            <p className="mt-3 text-sm text-slate-400">
              {item.resource_type} · {item.resource_id}
            </p>

            <p className="mt-4 text-slate-300">{item.recommendation}</p>
          </div>
        ))}
      </div>

      {result?.total_recommendations === 0 && (
        <div
          className="mt-6 rounded-xl border
          border-slate-800 bg-[#111827] p-10 text-center"
        >
          <CheckCircle size={45} className="mx-auto text-green-400" />

          <h2 className="mt-4 text-xl font-semibold">
            No optimization issues detected
          </h2>

          <p className="mt-2 text-slate-400">
            No resources currently match our optimization rules.
          </p>
        </div>
      )}
    </div>
  );
}
