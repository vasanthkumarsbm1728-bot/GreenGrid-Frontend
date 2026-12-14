
import { useEffect, useMemo, useState } from "react";
import {
  Zap,
  Plus,
  Search,
  IndianRupee,
  Activity,
  TrendingUp,
  Trash2,
  X,
  CalendarDays,
  Gauge,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const today = () => new Date().toISOString().slice(0, 10);

const initialRecords = [
  { id: 1, date: today(), source: "Production Unit", kwh: 125, rate: 8 },
  { id: 2, date: today(), source: "Office Building", kwh: 65, rate: 8 },
  { id: 3, date: today(), source: "Solar System", kwh: 85, rate: 0 },
];

const emptyForm = {
  date: today(),
  source: "Production Unit",
  kwh: "",
  rate: "8",
};

export default function EnergyManagement() {
  const [records, setRecords] = useState(() => {
    try {
      const saved = localStorage.getItem("greengrid-energy");
      return saved ? JSON.parse(saved) : initialRecords;
    } catch {
      return initialRecords;
    }
  });

  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("7");

  useEffect(() => {
    localStorage.setItem("greengrid-energy", JSON.stringify(records));
  }, [records]);

  const totalEnergy = records.reduce(
    (sum, record) => sum + Number(record.kwh),
    0
  );

  const totalCost = records.reduce(
    (sum, record) => sum + Number(record.kwh) * Number(record.rate),
    0
  );

  const averageEnergy =
    records.length > 0 ? totalEnergy / records.length : 0;

  const filteredRecords = records.filter((record) => {
    return (
      record.source.toLowerCase().includes(search.toLowerCase()) ||
      record.date.includes(search)
    );
  });

  const chartData = useMemo(() => {
    const days = Number(period);
    const result = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);

      const key = date.toISOString().slice(0, 10);

      const usage = records
        .filter((record) => record.date === key)
        .reduce((sum, record) => sum + Number(record.kwh), 0);

      result.push({
        date: date.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
        }),
        usage,
      });
    }

    return result;
  }, [records, period]);

  function addRecord(event) {
    event.preventDefault();

    const kwh = Number(form.kwh);
    const rate = Number(form.rate);

    if (
      !form.date ||
      !form.source.trim() ||
      !Number.isFinite(kwh) ||
      !Number.isFinite(rate) ||
      kwh <= 0 ||
      rate < 0
    ) {
      alert("Please enter valid energy details.");
      return;
    }

    setRecords((current) => [
      {
        id: Date.now(),
        date: form.date,
        source: form.source.trim(),
        kwh,
        rate,
      },
      ...current,
    ]);

    setForm(emptyForm);
    setShowForm(false);
  }

  function deleteRecord(id) {
    if (window.confirm("Delete this energy record?")) {
      setRecords((current) =>
        current.filter((record) => record.id !== id)
      );
    }
  }

  const todayEnergy = records
    .filter((record) => record.date === today())
    .reduce((sum, record) => sum + Number(record.kwh), 0);

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Energy Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Monitor electricity consumption, usage trends and energy costs.
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Plus size={19} />
          Add Energy Record
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <EnergyCard
          title="Total Consumption"
          value={totalEnergy.toLocaleString("en-IN", {
            maximumFractionDigits: 1,
          })}
          unit="kWh"
          icon={Zap}
          color="emerald"
        />

        <EnergyCard
          title="Today's Usage"
          value={todayEnergy.toLocaleString("en-IN", {
            maximumFractionDigits: 1,
          })}
          unit="kWh"
          icon={Activity}
          color="blue"
        />

        <EnergyCard
          title="Total Energy Cost"
          value={`₹${totalCost.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
          })}`}
          unit=""
          icon={IndianRupee}
          color="orange"
        />

        <EnergyCard
          title="Average Record Usage"
          value={averageEnergy.toFixed(1)}
          unit="kWh"
          icon={Gauge}
          color="purple"
        />
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-gray-800">
              Energy Consumption Analytics
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              Recorded consumption by day · kWh
            </p>
          </div>

          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none"
          >
            <option value="7">Last 7 days</option>
            <option value="14">Last 14 days</option>
            <option value="30">Last 30 days</option>
          </select>
        </div>

        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient
                  id="energyManagementGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#edf0ee"
              />
              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
              />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="usage"
                name="Energy usage"
                stroke="#059669"
                strokeWidth={3}
                fill="url(#energyManagementGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-gray-800">Energy Records</h3>
            <p className="mt-1 text-xs text-gray-400">
              {filteredRecords.length} records displayed
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2">
            <Search size={17} className="text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search source or date..."
              className="w-full text-sm outline-none sm:w-56"
            />
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">
                <th className="px-3 py-4">Date</th>
                <th className="px-3 py-4">Energy Source</th>
                <th className="px-3 py-4">Consumption</th>
                <th className="px-3 py-4">Rate / kWh</th>
                <th className="px-3 py-4">Total Cost</th>
                <th className="px-3 py-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.map((record) => (
                <tr
                  key={record.id}
                  className="border-b border-gray-50 hover:bg-gray-50"
                >
                  <td className="px-3 py-4 text-gray-600">
                    {record.date}
                  </td>
                  <td className="px-3 py-4 font-semibold text-gray-800">
                    {record.source}
                  </td>
                  <td className="px-3 py-4 font-semibold">
                    {record.kwh} kWh
                  </td>
                  <td className="px-3 py-4 text-gray-600">
                    ₹{record.rate}
                  </td>
                  <td className="px-3 py-4 font-semibold text-emerald-700">
                    ₹{(record.kwh * record.rate).toLocaleString("en-IN", {
                      maximumFractionDigits: 2,
                    })}
                  </td>
                  <td className="px-3 py-4">
                    <button
                      onClick={() => deleteRecord(record.id)}
                      className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                      title="Delete record"
                    >
                      <Trash2 size={17} />
                    </button>
                  </td>
                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="py-12 text-center text-gray-400"
                  >
                    No energy records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  Add Energy Record
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Record electricity consumption.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={addRecord} className="space-y-4">
              <FormField label="Date">
                <input
                  type="date"
                  required
                  value={form.date}
                  onChange={(e) =>
                    setForm({ ...form, date: e.target.value })
                  }
                  className="energy-input"
                />
              </FormField>

              <FormField label="Energy Source">
                <select
                  value={form.source}
                  onChange={(e) =>
                    setForm({ ...form, source: e.target.value })
                  }
                  className="energy-input"
                >
                  <option>Production Unit</option>
                  <option>Office Building</option>
                  <option>Solar System</option>
                  <option>Lighting System</option>
                  <option>HVAC System</option>
                  <option>Other</option>
                </select>
              </FormField>

              <FormField label="Consumption (kWh)">
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={form.kwh}
                  onChange={(e) =>
                    setForm({ ...form, kwh: e.target.value })
                  }
                  placeholder="Enter energy usage"
                  className="energy-input"
                />
              </FormField>

              <FormField label="Electricity Rate (₹ per kWh)">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  required
                  value={form.rate}
                  onChange={(e) =>
                    setForm({ ...form, rate: e.target.value })
                  }
                  className="energy-input"
                />
              </FormField>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Save Energy Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold text-blue-800">
          <TrendingUp size={18} />
          Energy Intelligence
        </p>
        <p className="mt-1 text-xs leading-5 text-blue-700">
          Consumption analytics are calculated from recorded entries.
          AI-based energy forecasting will be integrated in a later module.
        </p>
      </div>
    </div>
  );
}

function EnergyCard({ title, value, unit, icon: Icon, color }) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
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

function FormField({ label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-semibold text-gray-700">{label}</span>
      {children}
    </label>
  );
}
