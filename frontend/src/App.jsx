
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Dashboard from "./pages/Dashboard";
import InventoryManagement from "./pages/InventoryManagement";
import EnergyManagement from "./pages/EnergyManagement";
import AIForecasting from "./pages/AIForecasting";
import Recommendations from "./pages/Recommendations";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";

function App() {
  const [active, setActive] = useState("Overview");
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f5f7f6]">
      <Sidebar
        active={active}
        setActive={setActive}
        open={open}
        setOpen={setOpen}
      />

      <main className="min-h-screen lg:pl-72">
        <Header
          active={active}
          setOpen={setOpen}
          setActive={setActive}
        />

        <div className="mx-auto max-w-[1600px] p-5 md:p-8">
          {active === "Overview" && <Dashboard />}
          {active === "Inventory Management" && <InventoryManagement />}
          {active === "Energy Management" && <EnergyManagement />}
          {active === "AI Forecasting" && <AIForecasting />}
          {active === "Recommendations" && <Recommendations />}
          {active === "Analytics & Reports" && <Analytics />}
          {active === "Settings" && <Settings />}
          {active === "Profile" && <Profile />}
          {active === "Notifications" && <Notifications />}

          {![
            "Overview",
            "Inventory Management",
            "Energy Management",
            "AI Forecasting",
            "Recommendations",
            "Analytics & Reports",
            "Settings",
            "Profile",
            "Notifications",
          ].includes(active) && (
            <div className="rounded-2xl bg-white p-10 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-800">
                {active}
              </h2>
              <p className="mt-3 text-sm text-gray-500">
                This module is coming soon.
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
