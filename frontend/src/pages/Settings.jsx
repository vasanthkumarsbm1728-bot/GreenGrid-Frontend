
import { useState } from "react";
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Palette,
  Shield,
  Save,
  RotateCcw,
} from "lucide-react";

export default function Settings() {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem("greengrid-settings");
    return saved
      ? JSON.parse(saved)
      : {
          systemName: "GreenGrid AI",
          email: "",
          currency: "INR",
          electricityRate: 8,
          lowStockAlerts: true,
          expiryAlerts: true,
          energyAlerts: true,
          emailNotifications: false,
          theme: "light",
        };
  });

  const update = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveSettings = () => {
    localStorage.setItem(
      "greengrid-settings",
      JSON.stringify(settings)
    );
    alert("Settings saved successfully!");
  };

  const resetSettings = () => {
    const defaults = {
      systemName: "GreenGrid AI",
      email: "",
      currency: "INR",
      electricityRate: 8,
      lowStockAlerts: true,
      expiryAlerts: true,
      energyAlerts: true,
      emailNotifications: false,
      theme: "light",
    };

    setSettings(defaults);
    localStorage.setItem(
      "greengrid-settings",
      JSON.stringify(defaults)
    );
  };

  const Toggle = ({ label, description, value, onChange }) => (
    <div className="settings-toggle">
      <div>
        <strong>{label}</strong>
        <p>{description}</p>
      </div>
      <label className="switch">
        <input
          type="checkbox"
          checked={value}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="switch-slider"></span>
      </label>
    </div>
  );

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage your GreenGrid AI application preferences.</p>
        </div>
        <div className="settings-actions">
          <button className="settings-reset" onClick={resetSettings}>
            <RotateCcw size={16} /> Reset
          </button>
          <button className="settings-save" onClick={saveSettings}>
            <Save size={16} /> Save Changes
          </button>
        </div>
      </div>

      <section className="settings-card">
        <h2><SettingsIcon size={19} /> General Settings</h2>
        <div className="settings-grid">
          <label>
            System Name
            <input
              value={settings.systemName}
              onChange={(e) => update("systemName", e.target.value)}
            />
          </label>
          <label>
            Administrator Email
            <input
              type="email"
              placeholder="admin@example.com"
              value={settings.email}
              onChange={(e) => update("email", e.target.value)}
            />
          </label>
          <label>
            Currency
            <select
              value={settings.currency}
              onChange={(e) => update("currency", e.target.value)}
            >
              <option value="INR">Indian Rupee (₹)</option>
              <option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option>
            </select>
          </label>
          <label>
            Electricity Rate (₹ / kWh)
            <input
              type="number"
              min="0"
              step="0.01"
              value={settings.electricityRate}
              onChange={(e) => update("electricityRate", e.target.value)}
            />
          </label>
        </div>
      </section>

      <section className="settings-card">
        <h2><Bell size={19} /> Notification Preferences</h2>
        <Toggle
          label="Low Stock Alerts"
          description="Notify when inventory goes below minimum stock."
          value={settings.lowStockAlerts}
          onChange={(v) => update("lowStockAlerts", v)}
        />
        <Toggle
          label="Expiry Alerts"
          description="Notify about products approaching expiry."
          value={settings.expiryAlerts}
          onChange={(v) => update("expiryAlerts", v)}
        />
        <Toggle
          label="Energy Alerts"
          description="Notify when energy consumption increases."
          value={settings.energyAlerts}
          onChange={(v) => update("energyAlerts", v)}
        />
        <Toggle
          label="Email Notifications"
          description="Enable email notification preference."
          value={settings.emailNotifications}
          onChange={(v) => update("emailNotifications", v)}
        />
      </section>

      <section className="settings-card">
        <h2><Palette size={19} /> Appearance</h2>
        <label className="settings-single">
          Dashboard Theme
          <select
            value={settings.theme}
            onChange={(e) => update("theme", e.target.value)}
          >
            <option value="light">Light</option>
            <option value="dark">Dark (preference only)</option>
          </select>
        </label>
      </section>

      <section className="settings-card">
        <h2><Shield size={19} /> System Information</h2>
        <div className="system-info">
          <span>Application</span><strong>GreenGrid AI</strong>
          <span>Version</span><strong>1.0.0</strong>
          <span>Storage</span><strong>Browser Local Storage</strong>
          <span>Platform</span><strong>Web Application</strong>
        </div>
      </section>
    </div>
  );
}
