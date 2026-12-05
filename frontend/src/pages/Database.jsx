import { useState } from "react";

import {
  Database as DatabaseIcon,
  Wallet,
  PieChart,
  Server,
  Lightbulb,
  Save,
  Eye,
} from "lucide-react";

import { api, hasApiKey } from "../services/api";

const sections = [
  {
    name: "Cost History",
    icon: Wallet,
    save: api.saveCostHistory,
    read: api.getSavedCosts,
    key: "history",
  },
  {
    name: "Service Costs",
    icon: PieChart,
    save: api.saveServiceSnapshot,
    read: api.getSavedServices,
    key: "snapshots",
  },
  {
    name: "Resource Inventory",
    icon: Server,
    save: api.saveInventorySnapshot,
    read: api.getSavedInventory,
    key: "snapshots",
  },
  {
    name: "Recommendations",
    icon: Lightbulb,
    save: api.saveRecommendationSnapshot,
    read: api.getSavedRecommendations,
    key: "snapshots",
  },
];

export default function Database() {
  const [status, setStatus] = useState(null);
  const [records, setRecords] = useState(null);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function execute(action) {
    setError("");
    setMessage("");

    if (!hasApiKey()) {
      setError("Configure your API key in Settings first.");
      return;
    }

    setLoading(true);

    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function checkStatus() {
    execute(async () => {
      setStatus(null);

      const result = await api.getDatabaseStatus();

      setStatus(result);

      setMessage("Database connection successful.");
    });
  }

  function saveSnapshot(section) {
    execute(async () => {
      const result = await section.save();

      setMessage(
        `${section.name} saved successfully.` +
          (result.records_saved !== undefined
            ? ` Records saved: ${result.records_saved}`
            : ""),
      );
    });
  }

  function viewRecords(section) {
    execute(async () => {
      setSelected(section.name);
      setRecords(null);

      const result = await section.read();

      setRecords(result[section.key] || []);
    });
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <DatabaseIcon size={32} className="text-purple-400" />

        <h1 className="text-3xl font-bold">Cloud Database</h1>
      </div>

      <p className="mt-2 text-slate-400">
        Store and retrieve AWS analytics using DynamoDB.
      </p>

      <div
        className="mt-6 rounded-xl border
        border-slate-800 bg-[#111827] p-6"
      >
        <div
          className="flex flex-wrap items-center
          justify-between gap-4"
        >
          <div>
            <h2 className="text-xl font-semibold">Amazon DynamoDB</h2>

            <p className="mt-2 text-sm text-slate-400">CloudOptima database</p>
          </div>

          <button
            disabled={loading}
            onClick={checkStatus}
            className="rounded-lg bg-purple-600
              px-5 py-3"
          >
            Check Connection
          </button>
        </div>

        {status && (
          <div
            className="mt-5 grid gap-4
            sm:grid-cols-3"
          >
            <div className="rounded-lg bg-slate-900 p-4">
              <p className="text-sm text-slate-400">Table Name</p>
              <p className="mt-2 font-semibold">{status.table_name}</p>
            </div>

            <div className="rounded-lg bg-slate-900 p-4">
              <p className="text-sm text-slate-400">Status</p>
              <p
                className={`mt-2 font-semibold ${
                  status.status === "ACTIVE"
                    ? "text-green-400"
                    : "text-yellow-400"
                }`}
              >
                {status.status}
              </p>
            </div>

            <div className="rounded-lg bg-slate-900 p-4">
              <p className="text-sm text-slate-400">Approximate Item Count</p>
              <p className="mt-2 font-semibold">{status.item_count}</p>
            </div>
          </div>
        )}
      </div>

      <p className="mt-5 text-sm text-slate-400">
        Saving cost snapshots may incur AWS API charges. Database reads and
        writes may also incur charges.
      </p>

      {loading && <p className="mt-4 text-blue-400">Processing request...</p>}

      {message && (
        <p
          className="mt-4 rounded-lg bg-green-950/40
          p-4 text-green-400"
        >
          {message}
        </p>
      )}

      {error && (
        <p
          className="mt-4 rounded-lg bg-red-950/40
          p-4 text-red-400"
        >
          {error}
        </p>
      )}

      <div
        className="mt-6 grid gap-5
        sm:grid-cols-2 xl:grid-cols-4"
      >
        {sections.map((section) => {
          const Icon = section.icon;

          return (
            <div
              key={section.name}
              className="rounded-xl border border-slate-800
                bg-[#111827] p-5"
            >
              <Icon size={28} className="text-blue-400" />

              <h2 className="mt-4 font-semibold">{section.name}</h2>

              <button
                disabled={loading}
                onClick={() => saveSnapshot(section)}
                className="mt-5 flex w-full items-center
                  justify-center gap-2 rounded-lg
                  bg-blue-600 px-3 py-3 text-sm"
              >
                <Save size={16} />
                Save Snapshot
              </button>

              <button
                disabled={loading}
                onClick={() => viewRecords(section)}
                className="mt-3 flex w-full items-center
                  justify-center gap-2 rounded-lg
                  border border-slate-700 px-3 py-3
                  text-sm text-slate-300"
              >
                <Eye size={16} />
                View Records
              </button>
            </div>
          );
        })}
      </div>

      {records !== null && (
        <div
          className="mt-6 rounded-xl border
          border-slate-800 bg-[#111827] p-6"
        >
          <h2 className="text-xl font-semibold">Stored {selected}</h2>

          <p className="mt-2 text-sm text-slate-400">
            Records returned: {records.length}
          </p>

          {records.length === 0 ? (
            <p className="mt-5 text-slate-500">No saved records found.</p>
          ) : (
            <div className="mt-5 space-y-4">
              {records.map((record) => (
                <details
                  key={`${record.PK}-${record.SK}`}
                  className="rounded-lg border
                    border-slate-800 bg-slate-900 p-4"
                >
                  <summary
                    className="cursor-pointer
                    font-medium"
                  >
                    {record.month || record.saved_at}

                    {record.cost !== undefined &&
                      ` — ${record.currency} ${record.cost}`}
                  </summary>

                  <pre
                    className="mt-4 max-h-80
                    overflow-auto text-xs text-slate-300"
                  >
                    {JSON.stringify(record, null, 2)}
                  </pre>
                </details>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
