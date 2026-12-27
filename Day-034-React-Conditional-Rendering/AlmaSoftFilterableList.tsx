import { useState, type ChangeEvent } from "react";

export type StockCategory = "Hardware" | "Networking" | "Print & ICT" | "Operations";
export type StockFilter = "ALL" | StockCategory;

export interface InventoryRecord {
  id: string;
  sku: string;
  name: string;
  category: StockCategory;
  unitPriceNaira: number;
  quantity: number;
}

const INITIAL_ITEMS: readonly InventoryRecord[] = [
  { id: "inv_1", sku: "NET-CAT6", name: "Cat6 Cable Roll (305m)", category: "Networking", unitPriceNaira: 18500, quantity: 6 },
  { id: "inv_2", sku: "SSD-256", name: "256GB SATA SSD", category: "Hardware", unitPriceNaira: 36000, quantity: 14 },
  { id: "inv_3", sku: "PRN-A4", name: "A4 Paper Ream & Ink Kit", category: "Print & ICT", unitPriceNaira: 9200, quantity: 0 },
  { id: "inv_4", sku: "OPS-UPS", name: "650VA Line-Interactive UPS", category: "Operations", unitPriceNaira: 48000, quantity: 3 }
];

const CATEGORIES: readonly StockCategory[] = [
  "Hardware",
  "Networking",
  "Print & ICT",
  "Operations"
];

function formatNaira(amount: number): string {
  return "₦" + Math.round(amount).toLocaleString("en-US");
}

interface EmptyStateProps {
  hasAnyItems: boolean;
  onResetFilters: () => void;
  onRestoreStarter: () => void;
}

function EmptyState({ hasAnyItems, onResetFilters, onRestoreStarter }: EmptyStateProps) {
  if (!hasAnyItems) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-2">
        <p className="text-sm font-semibold text-slate-800">No inventory records yet</p>
        <p className="text-xs text-slate-500">
          Your AlmaSoft Sabon Gari catalog is currently empty.
        </p>
        <button
          type="button"
          onClick={onRestoreStarter}
          className="mt-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
        >
          Restore Starter Items
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center space-y-2">
      <p className="text-sm font-semibold text-slate-800">No matching items found</p>
      <p className="text-xs text-slate-500">
        Try a different keyword, switch categories, or turn off the low-stock filter.
      </p>
      <button
        type="button"
        onClick={onResetFilters}
        className="mt-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );
}

export function AlmaSoftFilterableList() {
  const [items, setItems] = useState<readonly InventoryRecord[]>(INITIAL_ITEMS);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<StockFilter>("ALL");
  const [onlyNeedsAttention, setOnlyNeedsAttention] = useState<boolean>(false);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === "ALL" || item.category === selectedCategory;

    const matchesAttention = !onlyNeedsAttention || item.quantity <= 3;

    const matchesSearch =
      normalizedSearch === "" ||
      item.name.toLowerCase().includes(normalizedSearch) ||
      item.sku.toLowerCase().includes(normalizedSearch) ||
      item.category.toLowerCase().includes(normalizedSearch);

    return matchesCategory && matchesAttention && matchesSearch;
  });

  function handleSearchChange(e: ChangeEvent<HTMLInputElement>) {
    setSearchQuery(e.target.value);
  }

  function handleCategoryChange(e: ChangeEvent<HTMLSelectElement>) {
    setSelectedCategory(e.target.value as StockFilter);
  }

  function handleResetFilters() {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setOnlyNeedsAttention(false);
  }

  function handleClearCatalog() {
    setItems([]);
  }

  function handleRestoreStarter() {
    setItems(INITIAL_ITEMS);
    handleResetFilters();
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              AlmaSoft Inventory &amp; Stock List
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Conditional rendering, stable <code>key</code>s, and empty-state fallbacks.
            </p>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearCatalog}
              className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
            >
              Clear List
            </button>
          )}
        </header>

        {/* Search & Filter Controls */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Search name or SKU..."
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          <select
            value={selectedCategory}
            onChange={handleCategoryChange}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={onlyNeedsAttention}
              onChange={(e) => setOnlyNeedsAttention(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            Low / Out of stock (&le; 3)
          </label>
        </section>

        {/* Results Meta */}
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong>{filteredItems.length}</strong> of <strong>{items.length}</strong> items
          </span>
          {(searchQuery !== "" || selectedCategory !== "ALL" || onlyNeedsAttention) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="font-semibold text-blue-600 hover:text-blue-800 cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Conditional List vs Empty State */}
        {filteredItems.length === 0 ? (
          <EmptyState
            hasAnyItems={items.length > 0}
            onResetFilters={handleResetFilters}
            onRestoreStarter={handleRestoreStarter}
          />
        ) : (
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
            {filteredItems.map((item) => {
              const isOutOfStock = item.quantity === 0;
              const isLowStock = item.quantity > 0 && item.quantity <= 3;

              return (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {item.name}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                        {item.category}
                      </span>
                      {isOutOfStock && (
                        <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                          Out of Stock
                        </span>
                      )}
                      {isLowStock && (
                        <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                          Low Stock ({item.quantity})
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      SKU: {item.sku} &bull; Qty: {item.quantity}
                    </p>
                  </div>

                  <span className="text-sm font-bold text-slate-900">
                    {formatNaira(item.unitPriceNaira)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export default AlmaSoftFilterableList;
