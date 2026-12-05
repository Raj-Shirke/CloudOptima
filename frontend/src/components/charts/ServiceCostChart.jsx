import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import ChartCard from "./ChartCard";

const COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#06b6d4",
  "#ec4899",
];

export default function ServiceCostChart({ services = [] }) {
  const data = services
    .map((item) => ({
      name: item.service,
      value: Number(item.cost),
      currency: item.currency,
    }))
    .filter((item) => Number.isFinite(item.value) && item.value > 0);

  const currency = data[0]?.currency || "USD";

  return (
    <ChartCard
      title="Cost by AWS Service"
      description="Distribution of positive service costs"
    >
      {data.length === 0 ? (
        <div
          className="flex h-full items-center
          justify-center text-slate-500"
        >
          No positive service costs available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="45%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={3}
              stroke="none"
            >
              {data.map((item, index) => (
                <Cell key={item.name} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>

            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: "10px",
              }}
              itemStyle={{ color: "#f8fafc" }}
              formatter={(value) => `${currency} ${Number(value).toFixed(4)}`}
            />

            <Legend
              wrapperStyle={{
                fontSize: "11px",
                paddingTop: "10px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
