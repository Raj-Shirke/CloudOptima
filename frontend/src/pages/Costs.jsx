import { useState } from "react";
import { api } from "../services/api";

export default function Costs() {
  const [monthly, setMonthly] = useState(null);
  const [services, setServices] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadCosts() {
    setLoading(true);
    setError("");
    setMonthly(null);
    setServices(null);

    try {
      const results = await Promise.allSettled([
        api.getMonthlyCost(),
        api.getServiceCosts(),
      ]);

      if (results[0].status === "fulfilled") {
        setMonthly(results[0].value);
      }

      if (results[1].status === "fulfilled") {
        setServices(results[1].value.services);
      }

      setError(
        results
          .filter((result) => result.status === "rejected")
          .map((result) => result.reason.message)
          .join(" | "),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Cost Analysis</h1>

      <p className="mt-2 text-slate-400">
        Understand your AWS spending by service.
      </p>

      <button
        onClick={loadCosts}
        disabled={loading}
        className="mt-6 rounded-lg bg-blue-600 px-5 py-3"
      >
        {loading ? "Loading..." : "Load Cost Data"}
      </button>

      {error && <p className="mt-4 text-red-400">{error}</p>}

      <div
        className="mt-6 rounded-xl border
        border-slate-800 bg-[#111827] p-6"
      >
        <p className="text-slate-400">Current Month Cost</p>

        <h2 className="mt-3 text-4xl font-bold text-blue-400">
          {monthly
            ? `${monthly.currency} ${Number(monthly.total_cost).toFixed(2)}`
            : "—"}
        </h2>
      </div>

      <div
        className="mt-6 overflow-x-auto rounded-xl
        border border-slate-800 bg-[#111827]"
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800 text-slate-400">
            <tr>
              <th className="p-4">AWS Service</th>
              <th className="p-4">Cost</th>
            </tr>
          </thead>

          <tbody>
            {services?.map((service, index) => (
              <tr key={index} className="border-t border-slate-800">
                <td className="p-4">{service.service}</td>

                <td className="p-4">
                  {service.currency} {Number(service.cost).toFixed(4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {services === null && (
          <p className="p-8 text-center text-slate-500">
            Load cost data to view service spending.
          </p>
        )}

        {services?.length === 0 && (
          <p className="p-8 text-center text-slate-500">
            No service cost records returned.
          </p>
        )}
      </div>
    </div>
  );
}
