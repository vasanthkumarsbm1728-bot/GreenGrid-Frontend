
import { useEffect, useMemo, useState } from "react";
import {
  Lightbulb,
  Zap,
  Package,
  AlertTriangle,
  CalendarClock,
  IndianRupee,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Search,
} from "lucide-react";

function readStorage(keys) {
  for (const key of keys) {
    try {
      const value = localStorage.getItem(key);
      if (value) {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Try the next possible storage key.
    }
  }
  return [];
}

function getQuantity(item) {
  return Number(item.quantity ?? item.stock ?? item.stockQuantity ?? 0);
}

function getMinimum(item) {
  return Number(item.minStock ?? item.minimumStock ?? item.reorderLevel ?? 0);
}

function createRecommendations(energy, products) {
  const results = [];

  // Inventory low-stock recommendations
  products.forEach((item) => {
    const quantity = getQuantity(item);
    const minimum = getMinimum(item);

    if (minimum > 0 && quantity <= minimum) {
      results.push({
        id: `stock-${item.id ?? item.sku ?? item.name}`,
        type: "Inventory",
        priority: "High",
        title: `Restock ${item.name ?? item.productName ?? "product"}`,
        description: `Current stock is ${quantity} units. Minimum required stock is ${minimum} units. Review purchasing requirements.`,
        action: "Review stock and create a purchase order.",
        icon: Package,
        color: "orange",
        saving: null,
      });
    }
  });

  // Expiry-risk recommendations
  products.forEach((item) => {
    const expiry = item.expiry ?? item.expiryDate ?? item.expiry_date;
    if (!expiry) return;

    const expiryDate = new Date(`${expiry}T00:00:00`);
    if (Number.isNaN(expiryDate.getTime())) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const daysLeft = Math.ceil(
      (expiryDate.getTime() - today.getTime()) / 86400000
    );

    if (daysLeft >= 0 && daysLeft <= 30) {
      results.push({
        id: `expiry-${item.id ?? item.sku ?? item.name}`,
        type: "Expiry Risk",
        priority: daysLeft <= 7 ? "High" : "Medium",
        title: `${item.name ?? item.productName ?? "Product"} expiring soon`,
        description: `This product expires in ${daysLeft} day(s), on ${expiry}.`,
        action: "Inspect stock and plan usage or replacement.",
        icon: CalendarClock,
        color: "red",
        saving: null,
      });
    }
  });

  // Energy recommendations
  if (energy.length > 0) {
    const sourceTotals = {};

    energy.forEach((record) => {
      const source = record.source ?? "Other";
      sourceTotals[source] =
        (sourceTotals[source] || 0) + Number(record.kwh || 0);
    });

    const highestSource = Object.entries(sourceTotals).sort(
      (a, b) => b[1] - a[1]
    )[0];

    if (highestSource) {
      results.push({
        id: `energy-${highestSource[0]}`,
        type: "Energy",
        priority: "Medium",
        title: `Review ${highestSource[0]} energy usage`,
        description: `${highestSource[0]} has the highest recorded consumption in the available records (${highestSource[1].toFixed(1)} kWh).`,
        action: "Inspect equipment schedules and identify efficiency opportunities.",
        icon: Zap,
        color: "emerald",
        saving: null,
      });
    }

    results.push({
      id: "energy-audit",
      type: "Energy",
      priority: "Low",
      title: "Schedule an energy efficiency review",
      description: "Review operating hours, lighting and equipment usage to identify possible energy-saving opportunities.",
      action: "Conduct an energy audit and record the results.",
      icon: Lightbulb,
      color: "blue",
      saving: null,
    });
  }

  if (results.length === 0) {
    results.push({
      id: "data-setup",
      type: "Getting Started",
      priority: "Low",
      title: "Add resource data",
      description: "Add energy records and inventory products to start receiving useful recommendations.",
      action: "Visit Energy Management and Inventory Management.",
      icon: Lightbulb,
      color: "blue",
      saving: null,
    });
  }

  return results;
}

export default function Recommendations() {
  const [energy] = useState(() =>
    readStorage(["greengrid-energy"])
  );

  const [products] = useState(() =>
    readStorage(["greengrid-products", "greengrid-inventory"])
  );

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [statuses, setStatuses] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("greengrid-recommendation-status") || "{}"
      );
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(
      "greengrid-recommendation-status",
      JSON.stringify(statuses)
    );
  }, [statuses]);

  const recommendations = useMemo(
    () => createRecommendations(energy, products),
    [energy, products]
  );

  const filtered = recommendations.filter((item) => {
    const matchesFilter = filter === "All" || item.type === filter;
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  const completed = recommendations.filter(
    (item) => statuses[item.id] === "Completed"
  ).length;

  const pending = recommendations.length - completed;

  function updateStatus(id, value) {
    setStatuses((current) => ({
      ...current,
      [id]: value,
    }));
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Smart Recommendations
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Actionable insights for energy efficiency and inventory control.
          </p>
        </div>
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
          <Lightbulb size={17} className="mr-2 inline" />
          Resource Intelligence
        </div>
      </section>

      <section className="rounded-2xl bg-gradient-to-r from-[#103d30] to-[#07835e] p-7 text-white">
        <p className="text-sm font-medium text-emerald-200">
          GREENGRID AI INSIGHTS
        </p>
        <h3 className="mt-2 text-2xl font-bold">
          Turn resource data into action.
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50/80">
          Identify low-stock products, monitor expiry risks and review
          energy consumption patterns using your recorded data.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <SummaryCard
          title="Total Recommendations"
          value={recommendations.length}
          icon={Lightbulb}
          color="blue"
        />
        <SummaryCard
          title="Pending Actions"
          value={pending}
          icon={Clock}
          color="orange"
        />
        <SummaryCard
          title="Completed Actions"
          value={completed}
          icon={CheckCircle2}
          color="emerald"
        />
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-gray-800">
              Recommendation Centre
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              {filtered.length} recommendations displayed
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2">
              <Search size={17} className="text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search recommendations..."
                className="w-full text-sm outline-none sm:w-48"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none"
            >
              <option>All</option>
              <option>Energy</option>
              <option>Inventory</option>
              <option>Expiry Risk</option>
              <option>Getting Started</option>
            </select>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {filtered.map((item) => {
            const Icon = item.icon;
            const status = statuses[item.id] || "Pending";

            const iconColors = {
              emerald: "bg-emerald-50 text-emerald-600",
              orange: "bg-orange-50 text-orange-600",
              red: "bg-red-50 text-red-600",
              blue: "bg-blue-50 text-blue-600",
            };

            return (
              <article
                key={item.id}
                className="rounded-xl border border-gray-100 p-5 transition hover:shadow-sm"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex gap-4">
                    <div className={`h-fit rounded-xl p-3 ${iconColors[item.color]}`}>
                      <Icon size={23} />
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-gray-800">
                          {item.title}
                        </h4>

                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          item.priority === "High"
                            ? "bg-red-50 text-red-700"
                            : item.priority === "Medium"
                              ? "bg-orange-50 text-orange-700"
                              : "bg-blue-50 text-blue-700"
                        }`}>
                          {item.priority} Priority
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        {item.description}
                      </p>

                      <p className="mt-3 text-sm font-medium text-emerald-700">
                        <ArrowUpRight size={16} className="mr-1 inline" />
                        Suggested action: {item.action}
                      </p>

                      <span className="mt-3 inline-block rounded-md bg-gray-100 px-2 py-1 text-xs text-gray-600">
                        {item.type}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 lg:min-w-44 lg:justify-end">
                    <select
                      value={status}
                      onChange={(e) =>
                        updateStatus(item.id, e.target.value)
                      }
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none"
                    >
                      <option>Pending</option>
                      <option>In Progress</option>
                      <option>Completed</option>
                    </select>
                  </div>
                </div>
              </article>
            );
          })}

          {filtered.length === 0 && (
            <div className="py-12 text-center text-sm text-gray-400">
              No recommendations match your search.
            </div>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <p className="text-sm font-semibold text-blue-800">
          <AlertTriangle size={17} className="mr-2 inline" />
          Recommendation methodology
        </p>
        <p className="mt-1 text-xs leading-5 text-blue-700">
          Recommendations are currently rule-based insights from browser
          records. Estimated savings are not calculated yet. A trained AI
          recommendation engine will be integrated with the Python service.
        </p>
      </section>
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    emerald: "bg-emerald-50 text-emerald-600",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
