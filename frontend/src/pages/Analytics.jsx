
import { useMemo, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import {
  Activity,
  Zap,
  IndianRupee,
  Package,
  TrendingUp,
  Download,
  RefreshCw,
  FileText,
} from "lucide-react";

const COLORS = ["#059669", "#3b82f6", "#8b5cf6", "#f97316", "#ec4899"];

function readArray(keys) {
  for (const key of keys) {
    try {
      const value = localStorage.getItem(key);
      if (value) {
        const parsed = JSON.parse(value);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Try another possible key.
    }
  }
  return [];
}

function getEnergyData() {
  return readArray(["greengrid-energy"]).map((item) => {
    const kwh = Number(item.kwh ?? item.consumption ?? 0);
    const rate = Number(item.rate ?? item.ratePerKwh ?? item.costPerKwh ?? 0);

    return {
      date: item.date || "",
      source: item.source || item.energySource || "Other",
      kwh,
      rate,
      cost: Number(item.totalCost ?? item.total_cost ?? item.cost ?? kwh * rate),
    };
  });
}

function getProducts() {
  return readArray(["greengrid-products", "greengrid-inventory"]);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function Analytics() {
  const [refresh, setRefresh] = useState(0);

  const energy = useMemo(() => getEnergyData(), [refresh]);
  const products = useMemo(() => getProducts(), [refresh]);

  const totalKwh = energy.reduce((sum, item) => sum + item.kwh, 0);
  const totalCost = energy.reduce((sum, item) => sum + item.cost, 0);
  const totalStock = products.reduce(
    (sum, item) => sum + Number(item.quantity ?? item.stock ?? 0),
    0
  );

  const monthlyData = useMemo(() => {
    const grouped = {};

    energy.forEach((item) => {
      if (!item.date) return;

      const date = new Date(`${item.date}T00:00:00`);
      if (Number.isNaN(date.getTime())) return;

      const key = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, "0")}`;

      if (!grouped[key]) {
        grouped[key] = {
          month: date.toLocaleDateString("en-IN", {
            month: "short",
            year: "2-digit",
          }),
          consumption: 0,
          cost: 0,
        };
      }

      grouped[key].consumption += item.kwh;
      grouped[key].cost += item.cost;
    });

    return Object.entries(grouped)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, value]) => ({
        ...value,
        consumption: Number(value.consumption.toFixed(2)),
        cost: Number(value.cost.toFixed(2)),
      }));
  }, [energy]);

  const sourceData = useMemo(() => {
    const grouped = {};

    energy.forEach((item) => {
      grouped[item.source] = (grouped[item.source] || 0) + item.kwh;
    });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value: Number(value.toFixed(2)),
    }));
  }, [energy]);

  const categoryData = useMemo(() => {
    const grouped = {};

    products.forEach((item) => {
      const category = item.category || "Uncategorized";
      grouped[category] =
        (grouped[category] || 0) +
        Number(item.quantity ?? item.stock ?? 0);
    });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value,
    }));
  }, [products]);

  const stockValueAvailable = products.some(
    (item) =>
      item.unitCost !== undefined ||
      item.purchasePrice !== undefined ||
      item.costPrice !== undefined
  );

  const inventoryValue = products.reduce((sum, item) => {
    const quantity = Number(item.quantity ?? item.stock ?? 0);
    const price = Number(
      item.unitCost ?? item.purchasePrice ?? item.costPrice ?? 0
    );
    return sum + quantity * price;
  }, 0);

  const averageCost =
    energy.length > 0 ? totalCost / energy.length : 0;

  const lowStock = products.filter((item) => {
    const quantity = Number(item.quantity ?? item.stock ?? 0);
    const minimum = Number(item.minStock ?? item.minimumStock ?? 0);
    return minimum > 0 && quantity <= minimum;
  }).length;

  const expiringSoon = products.filter((item) => {
    const expiry = item.expiry ?? item.expiryDate ?? item.expiry_date;
    if (!expiry) return false;

    const days = Math.ceil(
      (new Date(`${expiry}T00:00:00`).getTime() -
        new Date(new Date().toDateString()).getTime()) /
        86400000
    );

    return days >= 0 && days <= 30;
  }).length;

  function downloadCSV() {
    const rows = [
      ["GreenGrid AI - Energy Report"],
      ["Date", "Energy Source", "Consumption (kWh)", "Rate (INR)", "Total Cost (INR)"],
      ...energy.map((item) => [
        item.date,
        item.source,
        item.kwh,
        item.rate,
        item.cost,
      ]),
      [],
      ["Total Consumption (kWh)", totalKwh],
      ["Total Electricity Cost (INR)", totalCost],
      [],
      ["Product", "SKU", "Category", "Quantity"],
      ...products.map((item) => [
        item.name ?? item.productName ?? "",
        item.sku ?? "",
        item.category ?? "",
        item.quantity ?? item.stock ?? 0,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "GreenGrid-Analytics-Report.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Analytics & Reports
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Understand energy consumption, electricity costs and inventory.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            onClick={() => setRefresh((value) => value + 1)}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={downloadCSV}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-2 rounded-xl bg-[#103d30] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0b3025]"
          >
            <FileText size={16} />
            Print / PDF
          </button>
        </div>
      </section>

      <section className="rounded-2xl bg-gradient-to-r from-[#103d30] to-[#07835e] p-7 text-white">
        <p className="text-sm font-medium text-emerald-200">
          RESOURCE PERFORMANCE INTELLIGENCE
        </p>
        <h3 className="mt-2 text-2xl font-bold">
          Measure performance. Improve efficiency.
        </h3>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-emerald-50/80">
          Review your recorded energy usage, electricity expenditure,
          stock distribution and operational risks.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Energy Consumption"
          value={totalKwh.toLocaleString("en-IN")}
          unit="kWh"
          icon={Zap}
          color="emerald"
        />
        <MetricCard
          title="Total Electricity Cost"
          value={formatCurrency(totalCost)}
          unit="recorded cost"
          icon={IndianRupee}
          color="blue"
        />
        <MetricCard
          title="Total Inventory Stock"
          value={totalStock.toLocaleString("en-IN")}
          unit="units"
          icon={Package}
          color="purple"
        />
        <MetricCard
          title="Energy Records"
          value={energy.length}
          unit="records"
          icon={Activity}
          color="orange"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-gray-800">
            Monthly Energy Consumption
          </h3>
          <p className="mt-1 text-xs text-gray-400">
            Aggregated from recorded energy dates
          </p>

          <div className="mt-6 h-72">
            {monthlyData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyData}>
                  <defs>
                    <linearGradient id="energyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="consumption"
                    name="Consumption (kWh)"
                    stroke="#059669"
                    strokeWidth={3}
                    fill="url(#energyFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-gray-800">
            Electricity Cost by Month
          </h3>
          <p className="mt-1 text-xs text-gray-400">
            Calculated from saved energy records
          </p>

          <div className="mt-6 h-72">
            {monthlyData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                  <Bar
                    dataKey="cost"
                    name="Electricity Cost"
                    fill="#3b82f6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-gray-800">
            Energy Consumption by Source
          </h3>
          <p className="mt-1 text-xs text-gray-400">
            Share of recorded kWh by energy source
          </p>

          <div className="mt-6 h-72">
            {sourceData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {sourceData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-gray-800">
            Inventory Stock by Category
          </h3>
          <p className="mt-1 text-xs text-gray-400">
            Current quantity distribution
          </p>

          <div className="mt-6 h-72">
            {categoryData.length === 0 ? (
              <EmptyChart />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar
                    dataKey="value"
                    name="Stock Units"
                    fill="#8b5cf6"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-gray-800">
            Operational Summary
          </h3>

          <div className="mt-5 space-y-4">
            <SummaryRow
              label="Average cost per energy record"
              value={formatCurrency(averageCost)}
            />
            <SummaryRow
              label="Low-stock products"
              value={lowStock}
            />
            <SummaryRow
              label="Products expiring within 30 days"
              value={expiringSoon}
            />
            <SummaryRow
              label="Energy records available"
              value={energy.length}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-gray-800">
            Inventory Valuation
          </h3>
          <p className="mt-1 text-xs text-gray-400">
            Based on available product purchase-price fields
          </p>

          <div className="mt-6 rounded-xl bg-purple-50 p-5">
            <Package className="text-purple-600" size={24} />
            <p className="mt-3 text-2xl font-bold text-gray-800">
              {stockValueAvailable
                ? formatCurrency(inventoryValue)
                : "Not available"}
            </p>
            <p className="mt-2 text-sm text-gray-600">
              {stockValueAvailable
                ? "Estimated current stock value from saved quantities and unit costs."
                : "Add unitCost, purchasePrice or costPrice to products to calculate inventory valuation."}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-blue-100 bg-blue-50 p-5">
        <h3 className="font-semibold text-blue-900">
          <TrendingUp size={18} className="mr-2 inline" />
          Research and model evaluation
        </h3>
        <p className="mt-2 text-sm leading-6 text-blue-800">
          Forecast accuracy metrics such as MAE, RMSE and MAPE will be
          calculated after historical observations and model predictions
          are available from the Python forecasting service. They are
          intentionally not estimated from dashboard data.
        </p>
      </section>

      <p className="pb-4 text-center text-xs text-gray-400">
        GreenGrid AI · Analytics research prototype · Based on locally saved records
      </p>
    </div>
  );
}

function MetricCard({ title, value, unit, icon: Icon, color }) {
  const styles = {
    emerald: "bg-emerald-50 text-emerald-600",
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${styles[color]}`}>
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-4 break-words text-2xl font-bold text-gray-800">
        {value}
      </p>
      <p className="mt-1 text-xs text-gray-400">{unit}</p>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-3">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-sm font-bold text-gray-800">{value}</span>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center text-gray-400">
      <Activity size={32} />
      <p className="mt-3 text-sm font-medium">No chart data available</p>
      <p className="mt-1 text-xs">
        Add records in the relevant management section.
      </p>
    </div>
  );
}

export default Analytics;
