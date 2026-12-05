import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import ChartCard from "./ChartCard";

export default function CPUChart({ instances = [] }) {
  const data = instances
    .filter(
      (instance) =>
        Number.isFinite(instance.average_cpu) &&
        Number.isFinite(instance.maximum_cpu),
    )
    .map((instance) => ({
      name: instance.instance_id.slice(-8),
      instanceId: instance.instance_id,
      average: instance.average_cpu,
      maximum: instance.maximum_cpu,
    }));

  return (
    <ChartCard
      title="EC2 CPU Utilization"
      description="Average and maximum CPU over the last 7 days"
    >
      {data.length === 0 ? (
        <div
          className="flex h-full items-center
          justify-center text-slate-500"
        >
          No EC2 CPU metrics available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
              vertical={false}
            />

            <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} />

            <YAxis domain={[0, 100]} unit="%" stroke="#94a3b8" fontSize={12} />

            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: "10px",
              }}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.instanceId || label
              }
              formatter={(value) => `${Number(value).toFixed(2)}%`}
            />

            <Legend />

            <Bar
              dataKey="average"
              name="Average CPU"
              fill="#3b82f6"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="maximum"
              name="Maximum CPU"
              fill="#8b5cf6"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
