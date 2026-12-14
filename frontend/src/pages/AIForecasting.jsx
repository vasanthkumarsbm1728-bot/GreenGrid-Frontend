
import { useMemo, useState } from "react";
import {
  BrainCircuit,
  Zap,
  Package,
  TrendingUp,
  Activity,
  AlertCircle,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function AIForecasting() {
  const [period, setPeriod] = useState("7");

  const energyRecords = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("greengrid-energy") || "[]");
    } catch {
      return [];
    }
  }, []);

  const inventory = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("greengrid-products") || "[]");
    } catch {
      return [];
    }
  }, []);

  const dailyUsage = useMemo(() => {
    const grouped = {};

    energyRecords.forEach((record) => {
      grouped[record.date] =
        (grouped[record.date] || 0) + Number(record.kwh);
    });

    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, usage]) => ({ date, usage }));
  }, [energyRecords]);

  const averageUsage =
    dailyUsage.length > 0
      ? dailyUsage.reduce((sum, item) => sum + item.usage, 0) /
        dailyUsage.length
      : 0;

  const forecast = useMemo(() => {
    const days = Number(period);
    const result = dailyUsage.slice(-7).map((item) => ({
      date: new Date(`${item.date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      }),
      actual: item.usage,
    }));

    const lastDate = dailyUsage.length
      ? new Date(`${dailyUsage[dailyUsage.length - 1].date}T00:00:00`)
      : new Date();

    for (let i = 1; i <= days; i++) {
      const date = new Date(lastDate);
      date.setDate(date.getDate() + i);

      result.push({
        date: date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        predicted: Number(averageUsage.toFixed(2)),
      });
    }

    return result;
  }, [dailyUsage, averageUsage, period]);

  const lowStock = inventory.filter(
    (item) => Number(item.quantity) <= Number(item.minStock)
  );

  const modelReady = dailyUsage.length >= 7;

  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-2xl font-bold text-gray-800">
          AI Forecasting
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Analyze historical resource usage and explore future demand.
        </p>
      </section>

      <section className="rounded-2xl bg-gradient-to-r from-[#103d30] to-[#087f5b] p-7 text-white">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/15 p-3">
            <BrainCircuit size={28} />
          </div>
          <div>
            <p className="text-sm text-emerald-200">
              GREEN GRID INTELLIGENCE
            </p>
            <h3 className="text-2xl font-bold">
              Predict. Prepare. Optimize.
            </h3>
          </div>
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-emerald-50/80">
          Explore consumption trends, estimate future energy requirements
          and identify inventory items that need attention.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ForecastCard
          title="Historical Energy Records"
          value={energyRecords.length}
          unit="records"
          icon={Zap}
          color="emerald"
        />
        <ForecastCard
          title="Average Daily Usage"
          value={averageUsage.toFixed(1)}
          unit="kWh"
          icon={Activity}
          color="blue"
        />
        <ForecastCard
          title="Products Monitored"
          value={inventory.length}
          unit="items"
          icon={Package}
          color="purple"
        />
        <ForecastCard
          title="Low Stock Alerts"
          value={lowStock.length}
          unit="items"
          icon={TrendingUp}
          color="orange"
        />
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-gray-800">
              Energy Consumption Forecast
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              Historical usage and moving-average baseline projection
            </p>
          </div>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
          >
            <option value="7">Next 7 days</option>
            <option value="14">Next 14 days</option>
            <option value="30">Next 30 days</option>
          </select>
        </div>

        <div className="mt-6 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={forecast}>
              <defs>
                <linearGradient id="actualEnergy" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="actual"
                name="Historical usage"
                stroke="#059669"
                fill="url(#actualEnergy)"
                connectNulls={false}
              />
              <Area
                type="monotone"
                dataKey="predicted"
                name="Baseline projection"
                stroke="#8b5cf6"
                strokeWidth={3}
                strokeDasharray="6 4"
                fill="none"
                connectNulls={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-4 rounded-xl bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-800">
            <BrainCircuit size={17} className="mr-2 inline" />
            Forecast methodology
          </p>
          <p className="mt-1 text-xs leading-5 text-blue-700">
            The current baseline uses the average of available daily
            consumption records. It is a simple statistical estimate,
            not a trained machine-learning model.
          </p>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Zap size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">
                Energy Model Readiness
              </h3>
              <p className="text-xs text-gray-400">
                Historical data availability
              </p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-3xl font-bold text-gray-800">
              {dailyUsage.length} / 7
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Distinct recorded days
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-emerald-500"
                style={{
                  width: `${Math.min((dailyUsage.length / 7) * 100, 100)}%`,
                }}
              />
            </div>
            <p className="mt-4 text-sm text-gray-600">
              {modelReady
                ? "Seven or more distinct days are available for initial model experiments."
                : "Collect more daily records before evaluating a forecasting model."}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Package size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">
                Inventory Demand Forecast
              </h3>
              <p className="text-xs text-gray-400">
                Inventory data availability
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-orange-50 p-4">
            <AlertCircle className="mb-2 text-orange-600" size={22} />
            <p className="text-sm font-semibold text-orange-900">
              Demand history required
            </p>
            <p className="mt-1 text-xs leading-5 text-orange-800">
              Current product quantities show stock levels, but demand
              forecasting requires historical stock-in and stock-out
              transactions. This feature will be developed after the
              inventory transaction system.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <h3 className="font-bold text-gray-800">
          Inventory Risk Overview
        </h3>
        <p className="mt-1 text-xs text-gray-400">
          Current stock threshold analysis
        </p>

        {lowStock.length === 0 ? (
          <p className="mt-5 text-sm text-emerald-700">
            No products are currently below their minimum stock level.
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {lowStock.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl bg-orange-50 p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-800">
                    {item.name}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Minimum stock: {item.minStock}
                  </p>
                </div>
                <span className="text-sm font-bold text-orange-700">
                  {item.quantity} left
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="pb-4 text-center text-xs text-gray-400">
        GreenGrid AI · Forecasting research prototype
      </p>
    </div>
  );
}

function ForecastCard({ title, value, unit, icon: Icon, color }) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${colors[color]}`}>
          <Icon size={21} />
        </div>
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <p className="text-3xl font-bold text-gray-800">{value}</p>
        <span className="text-sm text-gray-400">{unit}</span>
      </div>
    </div>
  );
}
