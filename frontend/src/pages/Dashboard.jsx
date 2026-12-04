import { useState } from "react";

import {
  Wallet,
  Server,
  Database,
  HardDrive,
  Lightbulb,
  RefreshCw,
} from "lucide-react";

import { Link } from "react-router-dom";

import StatCard from "../components/StatCard";
import { api, hasApiKey } from "../services/api";

export default function Dashboard() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);

  async function loadDashboard() {
    if (!hasApiKey()) {
      setErrors(["Configure your API key in Settings first."]);
      return;
    }

    setLoading(true);
    setErrors([]);
    setData({});

    const requests = [
      ["cost", api.getMonthlyCost],
      ["ec2", api.getEC2],
      ["s3", api.getS3],
      ["ebs", api.getEBS],
      ["recommendations", api.getRecommendations],
    ];

    try {
      const results = await Promise.allSettled(
        requests.map(([, request]) => request()),
      );

      const nextData = {};
      const nextErrors = [];

      results.forEach((result, index) => {
        const name = requests[index][0];

        if (result.status === "fulfilled") {
          nextData[name] = result.value;
        } else {
          nextErrors.push(`${name}: ${result.reason.message}`);
        }
      });

      setData(nextData);
      setErrors(nextErrors);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div
        className="flex flex-wrap items-center
        justify-between gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold">Cloud Overview</h1>

          <p className="mt-2 text-slate-400">
            Monitor and optimize your AWS infrastructure.
          </p>
        </div>

        <button
          onClick={loadDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg
            bg-blue-600 px-4 py-3 hover:bg-blue-500"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} />

          {loading ? "Loading..." : "Refresh Data"}
        </button>
      </div>

      {!hasApiKey() && (
        <div
          className="mt-5 rounded-lg border
          border-blue-900 bg-blue-950/30 p-4"
        >
          Configure your API key in{" "}
          <Link to="/settings" className="text-blue-400 underline">
            Settings
          </Link>{" "}
          before loading AWS data.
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
        className="mt-8 grid gap-5 sm:grid-cols-2
        xl:grid-cols-4"
      >
        <StatCard
          title="Monthly Cost"
          value={
            data.cost
              ? `${data.cost.currency} ${Number(data.cost.total_cost).toFixed(
                  2,
                )}`
              : "—"
          }
          subtitle="Current billing period"
          icon={Wallet}
        />

        <StatCard
          title="EC2 Instances"
          value={data.ec2?.total_instances ?? "—"}
          subtitle={`${data.ec2?.running_instances ?? "—"} running`}
          icon={Server}
          color="text-green-400"
        />

        <StatCard
          title="S3 Buckets"
          value={data.s3?.total_buckets ?? "—"}
          subtitle="Account-level bucket inventory"
          icon={Database}
          color="text-purple-400"
        />

        <StatCard
          title="Recommendations"
          value={data.recommendations?.total_recommendations ?? "—"}
          subtitle="Optimization opportunities"
          icon={Lightbulb}
          color="text-yellow-400"
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <StatCard
          title="EBS Volumes"
          value={data.ebs?.total_volumes ?? "—"}
          subtitle={`${data.ebs?.total_storage_gib ?? "—"} GiB provisioned`}
          icon={HardDrive}
        />

        <StatCard
          title="Unattached Volumes"
          value={data.ebs?.unattached_volumes ?? "—"}
          subtitle="Potential storage optimization"
          icon={HardDrive}
          color="text-orange-400"
        />
      </div>

      <div
        className="mt-6 rounded-xl border
        border-slate-800 bg-[#111827] p-6"
      >
        <h2 className="text-lg font-semibold">Optimization Summary</h2>

        {data.recommendations ? (
          <div
            className="mt-5 grid grid-cols-2 gap-4
            md:grid-cols-4"
          >
            {[
              ["High", "high_priority", "text-red-400"],
              ["Medium", "medium_priority", "text-yellow-400"],
              ["Low", "low_priority", "text-green-400"],
              ["Informational", "informational", "text-blue-400"],
            ].map(([label, key, color]) => (
              <div key={key} className="rounded-lg bg-slate-900 p-4">
                <p className="text-sm text-slate-400">{label}</p>

                <p className={`mt-2 text-2xl font-bold ${color}`}>
                  {data.recommendations[key]}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-slate-500">
            Load AWS data to view recommendations.
          </p>
        )}
      </div>
    </div>
  );
}
