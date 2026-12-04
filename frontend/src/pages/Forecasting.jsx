import { TrendingUp } from "lucide-react";

export default function Forecasting() {
  return (
    <div>
      <h1 className="text-3xl font-bold">AI Cost Forecasting</h1>

      <p className="mt-2 text-slate-400">
        Predict future AWS spending using machine learning.
      </p>

      <div
        className="mt-6 rounded-xl border
        border-slate-800 bg-[#111827] p-12 text-center"
      >
        <TrendingUp size={60} className="mx-auto text-blue-400" />

        <h2 className="mt-5 text-xl font-semibold">Coming Soon</h2>

        <p className="mt-3 text-slate-400">
          The forecasting model will be integrated in Lesson 13.
        </p>
      </div>
    </div>
  );
}
