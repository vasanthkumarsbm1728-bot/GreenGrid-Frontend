
import { useEffect, useState } from "react";
import {
  Plus,
  Search,
  Package,
  AlertTriangle,
  Boxes,
  Pencil,
  Trash2,
  X,
  CalendarDays,
} from "lucide-react";

const initialProducts = [
  {
    id: 1,
    name: "Solar Panel 450W",
    category: "Electronics",
    sku: "SOL-450",
    quantity: 120,
    minStock: 30,
    expiry: "",
  },
  {
    id: 2,
    name: "Lithium Battery",
    category: "Components",
    sku: "BAT-220",
    quantity: 12,
    minStock: 20,
    expiry: "2027-06-30",
  },
  {
    id: 3,
    name: "Copper Wire",
    category: "Materials",
    sku: "COP-105",
    quantity: 85,
    minStock: 25,
    expiry: "",
  },
  {
    id: 4,
    name: "LED Controller",
    category: "Electronics",
    sku: "LED-090",
    quantity: 8,
    minStock: 15,
    expiry: "",
  },
];

const emptyForm = {
  name: "",
  category: "Electronics",
  sku: "",
  quantity: "",
  minStock: "",
  expiry: "",
};

export default function InventoryManagement() {
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem("greengrid-products");
      return saved ? JSON.parse(saved) : initialProducts;
    } catch {
      return initialProducts;
    }
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    localStorage.setItem("greengrid-products", JSON.stringify(products));
  }, [products]);

  const lowStock = products.filter(
    (product) => product.quantity <= product.minStock
  );

  const expiringSoon = products.filter((product) => {
    if (!product.expiry) return false;

    const today = new Date();
    const expiryDate = new Date(`${product.expiry}T00:00:00`);
    const days = (expiryDate - today) / (1000 * 60 * 60 * 24);

    return days >= 0 && days <= 30;
  });

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.sku.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (filter === "Low Stock" && product.quantity <= product.minStock) ||
      (filter === "In Stock" && product.quantity > product.minStock);

    return matchesSearch && matchesFilter;
  });

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEditForm(product) {
    setEditingId(product.id);
    setForm({
      ...product,
      quantity: String(product.quantity),
      minStock: String(product.minStock),
    });
    setShowForm(true);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const productData = {
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim(),
      quantity: Number(form.quantity),
      minStock: Number(form.minStock),
    };

    if (
      !productData.name ||
      !productData.sku ||
      !Number.isFinite(productData.quantity) ||
      !Number.isFinite(productData.minStock) ||
      productData.quantity < 0 ||
      productData.minStock < 0
    ) {
      alert("Please enter valid product details.");
      return;
    }

    if (editingId !== null) {
      setProducts((current) =>
        current.map((product) =>
          product.id === editingId
            ? { ...productData, id: editingId }
            : product
        )
      );
    } else {
      setProducts((current) => [
        ...current,
        { ...productData, id: Date.now() },
      ]);
    }

    setShowForm(false);
    setForm(emptyForm);
    setEditingId(null);
  }

  function deleteProduct(id) {
    if (window.confirm("Are you sure you want to delete this product?")) {
      setProducts((current) =>
        current.filter((product) => product.id !== id)
      );
    }
  }

  function stockStatus(product) {
    if (product.quantity === 0) return "Out of Stock";
    if (product.quantity <= product.minStock) return "Low Stock";
    return "In Stock";
  }

  function expiryStatus(product) {
    if (!product.expiry) return "Not applicable";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const expiry = new Date(`${product.expiry}T00:00:00`);
    const days = Math.ceil((expiry - today) / 86400000);

    if (days < 0) return "Expired";
    if (days <= 30) return "Expiring Soon";
    return "Valid";
  }

  return (
    <div className="space-y-6">
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">
            Inventory Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage products, stock levels and expiry information.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          <Plus size={19} />
          Add Product
        </button>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Products"
          value={products.length}
          icon={Package}
          color="blue"
        />
        <SummaryCard
          title="Total Stock Units"
          value={products.reduce((sum, p) => sum + p.quantity, 0)}
          icon={Boxes}
          color="emerald"
        />
        <SummaryCard
          title="Low Stock Items"
          value={lowStock.length}
          icon={AlertTriangle}
          color="orange"
        />
        <SummaryCard
          title="Expiring Soon"
          value={expiringSoon.length}
          icon={CalendarDays}
          color="purple"
        />
      </section>

      <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="font-bold text-gray-800">Product Inventory</h3>
            <p className="mt-1 text-xs text-gray-400">
              {filteredProducts.length} products displayed
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2">
              <Search size={17} className="text-gray-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search product or SKU..."
                className="w-full text-sm outline-none sm:w-52"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none"
            >
              <option>All</option>
              <option>In Stock</option>
              <option>Low Stock</option>
            </select>
          </div>
        </div>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs uppercase tracking-wide text-gray-400">
                <th className="px-3 py-4">Product</th>
                <th className="px-3 py-4">SKU</th>
                <th className="px-3 py-4">Category</th>
                <th className="px-3 py-4">Quantity</th>
                <th className="px-3 py-4">Stock Status</th>
                <th className="px-3 py-4">Expiry</th>
                <th className="px-3 py-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredProducts.map((product) => {
                const status = stockStatus(product);
                const expiry = expiryStatus(product);

                return (
                  <tr
                    key={product.id}
                    className="border-b border-gray-50 hover:bg-gray-50"
                  >
                    <td className="px-3 py-4 font-semibold text-gray-800">
                      {product.name}
                    </td>
                    <td className="px-3 py-4 text-gray-500">{product.sku}</td>
                    <td className="px-3 py-4 text-gray-600">
                      {product.category}
                    </td>
                    <td className="px-3 py-4 font-semibold">
                      {product.quantity}
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          status === "In Stock"
                            ? "bg-emerald-50 text-emerald-700"
                            : status === "Low Stock"
                              ? "bg-orange-50 text-orange-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <span
                        className={`text-xs font-medium ${
                          expiry === "Expired"
                            ? "text-red-600"
                            : expiry === "Expiring Soon"
                              ? "text-orange-600"
                              : "text-gray-500"
                        }`}
                      >
                        {product.expiry || "—"}{" "}
                        {expiry !== "Not applicable" && `(${expiry})`}
                      </span>
                    </td>
                    <td className="px-3 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEditForm(product)}
                          title="Edit product"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>
                        <button
                          onClick={() => deleteProduct(product.id)}
                          title="Delete product"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-400">
                    No products found. Try another search or add a product.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-gray-800">
                  {editingId !== null ? "Edit Product" : "Add New Product"}
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Enter the product information below.
                </p>
              </div>

              <button
                onClick={() => setShowForm(false)}
                className="rounded-lg p-2 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Product Name">
                  <input
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Enter product name"
                    className="form-input"
                  />
                </FormField>

                <FormField label="SKU">
                  <input
                    required
                    value={form.sku}
                    onChange={(e) =>
                      setForm({ ...form, sku: e.target.value })
                    }
                    placeholder="e.g. SOL-450"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Category">
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="form-input"
                  >
                    <option>Electronics</option>
                    <option>Components</option>
                    <option>Materials</option>
                    <option>Tools</option>
                    <option>Packaging</option>
                    <option>Other</option>
                  </select>
                </FormField>

                <FormField label="Quantity">
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={(e) =>
                      setForm({ ...form, quantity: e.target.value })
                    }
                    placeholder="Available units"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Minimum Stock Level">
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.minStock}
                    onChange={(e) =>
                      setForm({ ...form, minStock: e.target.value })
                    }
                    placeholder="Alert threshold"
                    className="form-input"
                  />
                </FormField>

                <FormField label="Expiry Date (Optional)">
                  <input
                    type="date"
                    value={form.expiry}
                    onChange={(e) =>
                      setForm({ ...form, expiry: e.target.value })
                    }
                    className="form-input"
                  />
                </FormField>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  {editingId !== null ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ title, value, icon: Icon, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-xl p-3 ${styles[color]}`}>
          <Icon size={21} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold text-gray-800">{value}</p>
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
