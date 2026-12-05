export default function ChartCard({ title, description, children }) {
  return (
    <section
      className="min-w-0 rounded-xl border
      border-slate-800 bg-[#111827] p-5"
    >
      <h2 className="text-lg font-semibold">{title}</h2>

      <p className="mt-1 text-sm text-slate-400">{description}</p>

      <div className="mt-6 h-[300px] min-w-0">{children}</div>
    </section>
  );
}
