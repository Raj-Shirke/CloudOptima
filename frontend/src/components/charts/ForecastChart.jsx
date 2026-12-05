import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";

import ChartCard from "./ChartCard";

export default function ForecastChart({ result, evaluation = false }) {
  if (!result) {
    return null;
  }

  let data;

  if (evaluation) {
    data = result.evaluation;
  } else {
    const history = result.history.slice(-30);

    const last = history[history.length - 1];

    data = [
      ...history.map((item, index) => ({
        ...item,

        ...(index === history.length - 1 ? { predicted: last.actual } : {}),
      })),

      ...result.forecast,
    ];
  }

  return (
    <ChartCard
      title={evaluation ? "Model Evaluation" : "Historical and Predicted Costs"}
      description={
        evaluation
          ? "Actual versus predicted values on held-out data"
          : "Recent historical spending and future predictions"
      }
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="#334155"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            stroke="#94a3b8"
            fontSize={11}
            minTickGap={35}
          />

          <YAxis stroke="#94a3b8" fontSize={12} />

          <Tooltip
            contentStyle={{
              backgroundColor: "#1e293b",
              border: "1px solid #334155",
              borderRadius: "10px",
            }}
            formatter={(value) =>
              `${result.currency} ${Number(value).toFixed(4)}`
            }
          />

          <Legend />

          {!evaluation && (
            <ReferenceLine
              x={result.historical_end_date}
              stroke="#64748b"
              strokeDasharray="4 4"
            />
          )}

          <Line
            type="linear"
            dataKey="actual"
            name="Actual Cost"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
            connectNulls={false}
          />

          <Line
            type="linear"
            dataKey="predicted"
            name="Predicted Cost"
            stroke="#a78bfa"
            strokeWidth={2}
            strokeDasharray="5 4"
            dot={false}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
