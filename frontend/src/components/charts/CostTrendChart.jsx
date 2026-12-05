import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import ChartCard from "./ChartCard";

export default function CostTrendChart({ history = [] }) {
  const data = history
    .map((item) => ({
      month: item.month,
      cost: Number(item.cost),
      currency: item.currency,
    }))
    .filter((item) => Number.isFinite(item.cost))
    .sort((a, b) => a.month.localeCompare(b.month));

  const currency = data[0]?.currency || "USD";

  return (
    <ChartCard
      title="Historical Cost Trend"
      description="AWS spending over completed months"
    >
      {data.length === 0 ? (
        <div
          className="flex h-full items-center
          justify-center text-slate-500"
        >
          No historical cost data available
        </div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.5} />

                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
              vertical={false}
            />

            <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />

            <YAxis stroke="#94a3b8" fontSize={12} />

            <Tooltip
              contentStyle={{
                backgroundColor: "#1e293b",
                border: "1px solid #334155",
                borderRadius: "10px",
                color: "#f8fafc",
              }}
              formatter={(value) => [
                `${currency} ${Number(value).toFixed(4)}`,
                "Cost",
              ]}
            />

            <Area
              type="monotone"
              dataKey="cost"
              stroke="#3b82f6"
              strokeWidth={3}
              fill="url(#costGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
