import { useState } from "react";
import { api } from "../services/api";

const configurations = {
  EC2: {
    request: api.getEC2,
    key: "instances",
    columns: [
      ["instance_id", "Instance ID"],
      ["instance_type", "Instance Type"],
      ["status", "Status"],
    ],
  },
  S3: {
    request: api.getS3,
    key: "buckets",
    columns: [
      ["name", "Bucket Name"],
      ["created_on", "Created On"],
    ],
  },
  EBS: {
    request: api.getEBS,
    key: "volumes",
    columns: [
      ["volume_id", "Volume ID"],
      ["size_gib", "Size (GiB)"],
      ["volume_type", "Volume Type"],
      ["status", "Status"],
    ],
  },
};

export default function Resources() {
  const [selected, setSelected] = useState("EC2");
  const [rows, setRows] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const config = configurations[selected];

  async function loadResources() {
    setLoading(true);
    setError("");
    setRows(null);

    try {
      const result = await config.request();
      setRows(result[config.key] || []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold">Resource Inventory</h1>

      <p className="mt-2 text-slate-400">Explore your AWS cloud resources.</p>

      <div className="mt-6 flex flex-wrap gap-3">
        {Object.keys(configurations).map((service) => (
          <button
            key={service}
            disabled={loading}
            onClick={() => {
              setSelected(service);
              setRows(null);
              setError("");
            }}
            className={`rounded-lg px-5 py-3 ${
              selected === service
                ? "bg-blue-600"
                : "bg-slate-800 text-slate-400"
            }`}
          >
            {service}
          </button>
        ))}

        <button
          onClick={loadResources}
          disabled={loading}
          className="rounded-lg border border-blue-600
            px-5 py-3 text-blue-400"
        >
          {loading ? "Loading..." : "Load Resources"}
        </button>
      </div>

      {error && <p className="mt-4 text-red-400">{error}</p>}

      <div
        className="mt-6 overflow-x-auto rounded-xl
        border border-slate-800 bg-[#111827]"
      >
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-800 text-slate-400">
            <tr>
              {config.columns.map(([key, label]) => (
                <th key={key} className="p-4">
                  {label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {rows?.map((row, index) => (
              <tr key={index} className="border-t border-slate-800">
                {config.columns.map(([key]) => (
                  <td key={key} className="p-4">
                    {row[key] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {rows === null && !loading && (
          <p className="p-8 text-center text-slate-500">
            Select a service and load its resources.
          </p>
        )}

        {rows?.length === 0 && (
          <p className="p-8 text-center text-slate-500">No resources found.</p>
        )}
      </div>
    </div>
  );
}
