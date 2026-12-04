export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = "text-blue-400",
}) {
  return (
    <div
      className="rounded-xl border border-slate-800
      bg-[#111827] p-5 transition-colors
      hover:border-slate-600"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className={`rounded-lg bg-slate-800 p-3 ${color}`}>
          <Icon size={22} />
        </div>
      </div>

      <h2 className="mt-4 text-3xl font-bold">{value}</h2>

      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}
