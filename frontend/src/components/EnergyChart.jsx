
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { day: "Mon", usage: 420 },
  { day: "Tue", usage: 380 },
  { day: "Wed", usage: 510 },
  { day: "Thu", usage: 450 },
  { day: "Fri", usage: 390 },
  { day: "Sat", usage: 320 },
  { day: "Sun", usage: 360 },
];

export default function EnergyChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="energyColor" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0ee" />
          <XAxis dataKey="day" axisLine={false} tickLine={false} />
          <YAxis axisLine={false} tickLine={false} />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="usage"
            stroke="#059669"
            strokeWidth={3}
            fill="url(#energyColor)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
