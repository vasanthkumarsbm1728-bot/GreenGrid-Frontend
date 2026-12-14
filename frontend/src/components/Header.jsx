
import { useState } from "react";
import {
  Menu,
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
} from "lucide-react";

export default function Header({ active, setOpen, setActive }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = (page) => {
    setActive(page);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-200 bg-white/90 px-5 backdrop-blur md:px-8">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setOpen(true)}
          className="rounded-lg p-2 hover:bg-gray-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <h2 className="text-xl font-bold text-gray-800">{active}</h2>
          <p className="hidden text-xs text-gray-400 sm:block">
            GreenGrid AI / Workspace
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl bg-gray-100 px-3 py-2 md:flex">
          <Search size={17} className="text-gray-400" />
          <input
            placeholder="Search dashboard..."
            className="w-40 bg-transparent text-sm outline-none"
          />
        </div>

        {/* Notification Bell */}
        <button
          onClick={() => navigate("Notifications")}
          className={`relative rounded-xl p-2.5 hover:bg-gray-100 ${
            active === "Notifications" ? "bg-emerald-50 text-emerald-700" : ""
          }`}
          title="Open Notifications"
          aria-label="Open Notifications"
        >
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
        </button>

        {/* Admin Menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-gray-100"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-800">
              G
            </div>

            <span className="hidden text-sm font-semibold sm:block">
              Admin
            </span>

            <ChevronDown size={15} />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-14 z-50 w-52 rounded-xl border border-gray-100 bg-white p-2 shadow-xl">
              <button
                onClick={() => navigate("Profile")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-gray-700 hover:bg-emerald-50"
              >
                <User size={17} />
                My Profile
              </button>

              <button
                onClick={() => navigate("Settings")}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm text-gray-700 hover:bg-emerald-50"
              >
                <Settings size={17} />
                Settings
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
