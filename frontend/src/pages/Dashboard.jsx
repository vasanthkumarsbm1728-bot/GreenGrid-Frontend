
import {
  Zap,
  Package,
  TrendingDown,
  BrainCircuit,
  ArrowUpRight,
  Lightbulb,
  AlertTriangle,
} from "lucide-react";

import StatCard from "../components/StatCard";
import EnergyChart from "../components/EnergyChart";
import InventoryChart from "../components/InventoryChart";

export default function Dashboard() {
  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#103d30] to-[#087f5b] p-7 text-white md:p-9">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-3 text-sm font-medium text-emerald-200">
            INTELLIGENT RESOURCE MANAGEMENT
          </p>

          <h2 className="text-3xl font-bold leading-tight md:text-4xl">
            Smarter Energy.
            <br />
            Sustainable Inventory.
          </h2>

          <p className="mt-4 max-w-lg text-sm leading-6 text-emerald-50/80">
            Monitor resources, forecast demand, reduce waste and make
            intelligent operational decisions with GreenGrid AI.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-900">
            <BrainCircuit size={18} />
            AI Intelligence Dashboard
          </div>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-24 h-80 w-80 rounded-full border-[35px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-40 right-36 h-80 w-80 rounded-full border-[35px] border-white/5" />
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Energy Consumption"
          value="2,845"
          unit="kWh"
          change="↓ 8.4% vs previous period"
          icon={Zap}
          color="emerald"
        />

        <StatCard
          title="Inventory Items"
          value="1,248"
          unit="items"
          change="Total recorded stock"
          icon={Package}
          color="blue"
        />

        <StatCard
          title="Potential Energy Savings"
          value="18.6"
          unit="%"
          change="Estimated optimization"
          icon={TrendingDown}
          color="orange"
        />

        <StatCard
          title="AI Forecast Accuracy"
          value="94.2"
          unit="%"
          change="Illustrative model metric"
          icon={BrainCircuit}
          color="purple"
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-800">
                Energy Consumption Trends
              </h3>
              <p className="mt-1 text-xs text-gray-400">
                Weekly sample data · kWh
              </p>
            </div>

            <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              Last 7 days
            </span>
          </div>
          <EnergyChart />
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <BrainCircuit size={22} />
            </div>
            <div>
              <h3 className="font-bold text-gray-800">AI Engine</h3>
              <p className="text-xs text-gray-400">Prototype status</p>
            </div>
          </div>

          <div className="mt-7 space-y-5">
            {[
              ["Energy Forecasting", "Ready for integration"],
              ["Inventory Forecasting", "Ready for integration"],
              ["Recommendation Engine", "Under development"],
            ].map(([name, status]) => (
              <div key={name}>
                <p className="text-sm font-semibold text-gray-700">{name}</p>
                <p className="mt-1 text-xs text-gray-400">{status}</p>
              </div>
            ))}
          </div>

          <div className="mt-7 rounded-xl bg-purple-50 p-4">
            <p className="text-sm font-semibold text-purple-800">
              AI Intelligence
            </p>
            <p className="mt-1 text-xs leading-5 text-purple-600">
              Connect forecasting models to generate live predictions.
            </p>
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="mb-6">
            <h3 className="font-bold text-gray-800">Inventory Overview</h3>
            <p className="mt-1 text-xs text-gray-400">
              Sample stock by category
            </p>
          </div>
          <InventoryChart />
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-gray-800">Smart Recommendations</h3>
          <p className="mt-1 text-xs text-gray-400">
            Example operational insights
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex gap-3 rounded-xl bg-emerald-50 p-4">
              <Lightbulb className="shrink-0 text-emerald-600" size={21} />
              <div>
                <p className="text-sm font-semibold text-emerald-900">
                  Energy Optimization
                </p>
                <p className="mt-1 text-xs leading-5 text-emerald-700">
                  Review peak-hour energy usage to identify potential savings.
                </p>
              </div>
            </div>

            <div className="flex gap-3 rounded-xl bg-orange-50 p-4">
              <AlertTriangle className="shrink-0 text-orange-600" size={21} />
              <div>
                <p className="text-sm font-semibold text-orange-900">
                  Inventory Monitoring
                </p>
                <p className="mt-1 text-xs leading-5 text-orange-700">
                  Review low-stock and expiry thresholds for critical products.
                </p>
              </div>
            </div>

            <div className="flex gap-3 rounded-xl bg-blue-50 p-4">
              <ArrowUpRight className="shrink-0 text-blue-600" size={21} />
              <div>
                <p className="text-sm font-semibold text-blue-900">
                  Demand Forecasting
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-700">
                  Use historical stock movement to plan future purchases.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="pb-4 text-center text-xs text-gray-400">
        GreenGrid AI · Smart Energy & Inventory Management Research Prototype
      </footer>
    </div>
  );
}
