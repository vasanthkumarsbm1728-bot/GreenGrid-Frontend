
import { useEffect, useMemo, useState } from "react";
import {
  Bell,
  AlertTriangle,
  Package,
  Zap,
  CalendarClock,
  CheckCheck,
  Trash2,
  RefreshCw,
  Info,
} from "lucide-react";

const READ_KEY = "greengrid-notification-read";
const DISMISSED_KEY = "greengrid-notification-dismissed";

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function getRecords(key, alternateKey) {
  const data = readStorage(key, readStorage(alternateKey, []));
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.products)) return data.products;
  if (Array.isArray(data?.records)) return data.records;
  if (Array.isArray(data?.items)) return data.items;
  return [];
}

function createNotifications() {
  const alerts = [];

  // Inventory alerts
  const products = getRecords("greengrid-products", "greengrid-inventory");

  products.forEach((product, index) => {
    const name =
      product.name || product.productName || product.title ||
      `Product ${index + 1}`;

    const stock = Number(
      product.quantity ?? product.stock ?? product.currentStock ??
      product.availableStock
    );

    const minimum = Number(
      product.minimumStock ?? product.minStock ?? product.reorderLevel ??
      product.threshold ?? 10
    );

    if (Number.isFinite(stock) && stock <= minimum) {
      alerts.push({
        id: `stock-${product.id ?? name}`,
        type: "stock",
        title: "Low Stock Warning",
        message: `${name} has only ${stock} units remaining. Minimum stock level: ${minimum}.`,
        date: "Inventory check",
        priority: "High",
      });
    }

    const expiryValue =
      product.expiryDate || product.expiry || product.expirationDate;

    if (expiryValue) {
      const expiry = new Date(expiryValue);
      if (!Number.isNaN(expiry.getTime())) {
        const daysLeft = Math.ceil(
          (expiry.getTime() - new Date().setHours(0, 0, 0, 0)) /
          (1000 * 60 * 60 * 24)
        );

        if (daysLeft <= 30) {
          alerts.push({
            id: `expiry-${product.id ?? name}`,
            type: "expiry",
            title: daysLeft < 0 ? "Product Expired" : "Expiry Warning",
            message:
              daysLeft < 0
                ? `${name} expired ${Math.abs(daysLeft)} day(s) ago.`
                : `${name} will expire in ${daysLeft} day(s).`,
            date: expiry.toLocaleDateString(),
            priority: daysLeft <= 7 ? "High" : "Medium",
          });
        }
      }
    }
  });

  // Energy alerts
  const energy = getRecords("greengrid-energy", "greengrid-energy-records");

  const readings = energy
    .map((record) => ({
      name: record.date || record.name || "Energy record",
      value: Number(record.kwh ?? record.consumption ?? record.units),
    }))
    .filter((record) => Number.isFinite(record.value) && record.value > 0);

  if (readings.length >= 2) {
    readings.forEach((reading, index) => {
      const previous = readings.filter((_, i) => i !== index);
      const average =
        previous.reduce((sum, item) => sum + item.value, 0) /
        previous.length;

      if (reading.value >= average * 1.5) {
        alerts.push({
          id: `energy-${index}-${reading.name}-${reading.value}`,
          type: "energy",
          title: "High Energy Consumption",
          message: `${reading.name} recorded ${reading.value} kWh, which is significantly higher than the average of ${average.toFixed(1)} kWh.`,
          date: reading.name,
          priority: "Medium",
        });
      }
    });
  }

  return alerts;
}

export default function Notifications() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [filter, setFilter] = useState("All");
  const [readIds, setReadIds] = useState(() => readStorage(READ_KEY, []));
  const [dismissedIds, setDismissedIds] = useState(() =>
    readStorage(DISMISSED_KEY, [])
  );

  const notifications = useMemo(
    () => createNotifications().filter((item) => !dismissedIds.includes(item.id)),
    [refreshKey, dismissedIds]
  );

  useEffect(() => {
    localStorage.setItem(READ_KEY, JSON.stringify(readIds));
  }, [readIds]);

  useEffect(() => {
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(dismissedIds));
  }, [dismissedIds]);

  const unreadCount = notifications.filter(
    (item) => !readIds.includes(item.id)
  ).length;

  const filteredNotifications = notifications.filter((item) => {
    if (filter === "Unread") return !readIds.includes(item.id);
    if (filter === "Read") return readIds.includes(item.id);
    return true;
  });

  function markAsRead(id) {
    setReadIds((current) =>
      current.includes(id) ? current : [...current, id]
    );
  }

  function markAllRead() {
    setReadIds((current) => [
      ...new Set([...current, ...notifications.map((item) => item.id)]),
    ]);
  }

  function clearAll() {
    setDismissedIds((current) => [
      ...new Set([...current, ...notifications.map((item) => item.id)]),
    ]);
  }

  const iconFor = (type) => {
    if (type === "stock") return <Package size={21} />;
    if (type === "expiry") return <CalendarClock size={21} />;
    if (type === "energy") return <Zap size={21} />;
    return <Info size={21} />;
  };

  return (
    <div className="notification-page">
      <div className="notification-heading">
        <div>
          <h2>Notifications & Alerts</h2>
          <p>Monitor inventory risks and energy consumption alerts.</p>
        </div>
        <button
          className="notification-refresh"
          onClick={() => setRefreshKey((value) => value + 1)}
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      <div className="notification-stats">
        <div className="notification-stat">
          <span className="notification-stat-icon"><Bell /></span>
          <div><p>Total Alerts</p><h3>{notifications.length}</h3></div>
        </div>
        <div className="notification-stat">
          <span className="notification-stat-icon warning"><AlertTriangle /></span>
          <div><p>Unread Alerts</p><h3>{unreadCount}</h3></div>
        </div>
        <div className="notification-stat">
          <span className="notification-stat-icon success"><CheckCheck /></span>
          <div><p>Read Alerts</p><h3>{notifications.length - unreadCount}</h3></div>
        </div>
      </div>

      <section className="notification-card">
        <div className="notification-toolbar">
          <div>
            <h3>Recent Alerts</h3>
            <p>Automatically detected from your saved project data.</p>
          </div>
          <div className="notification-actions">
            <button onClick={markAllRead}>Mark all as read</button>
            <button className="notification-clear" onClick={clearAll}>
              <Trash2 size={15} /> Clear all
            </button>
          </div>
        </div>

        <div className="notification-filters">
          {["All", "Unread", "Read"].map((item) => (
            <button
              key={item}
              className={filter === item ? "active" : ""}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="notification-empty">
            <CheckCheck size={38} />
            <h3>No notifications found</h3>
            <p>There are no alerts in this category. Refresh to check your latest records.</p>
          </div>
        ) : (
          <div className="notification-list">
            {filteredNotifications.map((item) => {
              const isRead = readIds.includes(item.id);

              return (
                <div
                  className={`notification-item ${isRead ? "is-read" : "is-unread"}`}
                  key={item.id}
                >
                  <div className={`notification-icon ${item.type}`}>
                    {iconFor(item.type)}
                  </div>
                  <div className="notification-content">
                    <div className="notification-title-row">
                      <h4>{item.title}</h4>
                      <span className={`notification-priority ${item.priority.toLowerCase()}`}>
                        {item.priority}
                      </span>
                    </div>
                    <p>{item.message}</p>
                    <span className="notification-date">{item.date}</span>
                  </div>
                  <div className="notification-read-action">
                    {isRead ? (
                      <span className="read-label">Read</span>
                    ) : (
                      <button onClick={() => markAsRead(item.id)}>
                        Mark read
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
