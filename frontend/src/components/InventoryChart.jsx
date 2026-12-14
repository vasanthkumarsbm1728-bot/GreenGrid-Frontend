
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

const data = [
  { category: "Electronics", stock: 120 },
  { category: "Components", stock: 85 },
  { category: "Materials", stock: 160 },
  { category: "Tools", stock: 65 },
  { category: "Packaging", stock: 95 },
];

export default function InventoryChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#edf0ee" />
          <XAxis dataKey="category" axisLine={false} tickLine={false} />
          <YAxis axisLine={false} tickLine={false} />
          <Tooltip />
          <Bar dataKey="stock" fill="#0d9488" radius={[7, 7, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
