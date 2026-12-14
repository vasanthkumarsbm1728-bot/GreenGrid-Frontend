
import {
  LayoutDashboard,
  Zap,
  Package,
  BrainCircuit,
  Lightbulb,
  ChartNoAxesCombined,
  Settings,
  Leaf,
  X,
  Bell,
} from "lucide-react";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Energy Management", icon: Zap },
  { name: "Inventory Management", icon: Package },
  { name: "AI Forecasting", icon: BrainCircuit },
  { name: "Recommendations", icon: Lightbulb },
  { name: "Analytics & Reports", icon: ChartNoAxesCombined },
  { name: "Notifications", icon: Bell },
  { name: "Settings", icon: Settings },
];

export default function Sidebar({ active, setActive, open, setOpen }) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#102c23] text-white transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-400 p-2 text-[#102c23]">
              <Leaf size={23} />
            </div>
            <div>
              <h1 className="text-xl font-bold">GreenGrid AI</h1>
              <p className="text-xs text-emerald-300">SMART MANAGEMENT</p>
            </div>
          </div>

          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X size={21} />
          </button>
        </div>

        <div className="px-5 pt-8 pb-3 text-xs font-semibold uppercase tracking-widest text-emerald-300/60">
          Workspace
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto px-4">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const selected = active === item.name;

            return (
              <button
                key={item.name}
                onClick={() => {
                  setActive(item.name);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                  selected
                    ? "bg-emerald-400 font-semibold text-[#102c23] shadow-lg"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="m-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4">
          <p className="text-sm font-semibold text-emerald-300">
            Sustainability Mode
          </p>
          <p className="mt-2 text-xs leading-5 text-white/60">
            Monitor resources and improve operational efficiency.
          </p>
        </div>
      </aside>
    </>
  );
}
