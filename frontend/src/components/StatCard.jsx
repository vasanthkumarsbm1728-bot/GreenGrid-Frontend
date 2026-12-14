
export default function StatCard({
  title,
  value,
  unit,
  change,
  icon: Icon,
  color = "emerald",
}) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>

      <div className="mt-5 flex items-baseline gap-2">
        <h3 className="text-3xl font-bold tracking-tight text-gray-800">
          {value}
        </h3>
        <span className="text-sm text-gray-400">{unit}</span>
      </div>

      <p className="mt-3 text-xs text-emerald-600">
        {change}
      </p>
    </div>
  );
}
