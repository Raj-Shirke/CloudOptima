import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import ChartCard from "./ChartCard";

export default function PriorityChart({ recommendations }) {
  const data = recommendations
    ? [
        {
          priority: "High",
          count: recommendations.high_priority,
          color: "#ef4444",
        },
        {
          priority: "Medium",
          count: recommendations.medium_priority,
          color: "#f59e0b",
        },
        {
          priority: "Low",
          count: recommendations.low_priority,
          color: "#10b981",
        },
        {
          priority: "Info",
          count: recommendations.informational,
          color: "#3b82f6",
        },
      ]
    : [];

  return (
    <ChartCard
      title="Recommendation Priorities"
      description="Optimization opportunities by severity"
    >
      {!recommendations ? (
        <div
          className="flex h-full items-center
          justify-center text-slate-500"
        >
          Load recommendation data
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ left: 10, right: 20 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
              horizontal={false}
            />

            <XAxis
              type="number"
              allowDecimals={false}
              domain={[0, (max) => Math.max(1, max)]}
              stroke="#94a3b8"
            />

            <YAxis
              type="category"
              dataKey="priority"
              stroke="#94a3b8"
              width={65}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: "10px",
              }}
            />

            <Bar dataKey="count" name="Recommendations" radius={[0, 5, 5, 0]}>
              {data.map((item) => (
                <Cell key={item.priority} fill={item.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
