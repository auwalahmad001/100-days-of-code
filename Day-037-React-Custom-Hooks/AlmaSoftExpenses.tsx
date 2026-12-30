import { useEffect, useMemo, useState, type ChangeEvent } from "react";

export type ExpenseCategory =
  | "Hardware"
  | "Networking"
  | "Print & ICT"
  | "Transport"
  | "Operations";

export interface ExpenseItem {
  id: string;
  title: string;
  amountNaira: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
}

export interface ExpenseFilters {
  category: ExpenseCategory | "ALL";
  search: string;
}

const STORAGE_KEY = "almasoft_expenses_v2";

const STARTER_EXPENSES: ExpenseItem[] = [
  { id: "exp_1", title: "Cat6 Cable Roll", amountNaira: 18500, category: "Networking", date: "2026-12-10" },
  { id: "exp_2", title: "256GB SATA SSD", amountNaira: 36000, category: "Hardware", date: "2026-12-12" },
  { id: "exp_3", title: "A4 Paper & Ink", amountNaira: 9200, category: "Print & ICT", date: "2026-12-15" }
];

function formatNaira(amount: number): string {
  return "₦" + Math.max(0, Math.round(amount)).toLocaleString("en-US");
}

function isValidExpense(value: unknown): value is ExpenseItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.amountNaira === "number" &&
    Number.isFinite(item.amountNaira) &&
    typeof item.category === "string" &&
    typeof item.date === "string"
  );
}

// --- 1. Reusable Custom Hook ---
export function useLocalStorageState<T>(
  key: string,
  initialValue: T
): [T, (next: T | ((prev: T) => T)) => void, boolean] {
  const [recoveredFromCorrupt, setRecoveredFromCorrupt] = useState<boolean>(false);

  const [state, setState] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initialValue;
      const parsed = JSON.parse(raw) as unknown;

      if (Array.isArray(initialValue)) {
        if (!Array.isArray(parsed)) {
          setRecoveredFromCorrupt(true);
          return initialValue;
        }
        const safeItems = parsed.filter(isValidExpense);
        if (safeItems.length !== parsed.length) {
          setRecoveredFromCorrupt(true);
        }
        return safeItems as T;
      }

      return parsed as T;
    } catch {
      setRecoveredFromCorrupt(true);
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage quota or private-mode write errors
    }
  }, [key, state]);

  return [state, setState, recoveredFromCorrupt];
}

// --- 2. Child Components Receiving Lifted State ---
interface SummaryProps {
  filteredTotal: number;
  allTotal: number;
  filteredCount: number;
  totalCount: number;
}

function ExpenseSummary({
  filteredTotal,
  allTotal,
  filteredCount,
  totalCount
}: SummaryProps) {
  return (
    <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs text-slate-500">Filtered Spend</p>
        <p className="mt-1 text-xl font-bold text-slate-900">
          {formatNaira(filteredTotal)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {filteredCount} of {totalCount} records
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs text-slate-500">Total Logged Spend</p>
        <p className="mt-1 text-xl font-bold text-slate-900">
          {formatNaira(allTotal)}
        </p>
        <p className="mt-1 text-xs text-slate-500">Persisted in localStorage</p>
      </div>
    </section>
  );
}

interface FilterBarProps {
  filters: ExpenseFilters;
  onChange: (next: ExpenseFilters) => void;
}

function ExpenseFilterBar({ filters, onChange }: FilterBarProps) {
  function handleSearch(e: ChangeEvent<HTMLInputElement>) {
    onChange({ ...filters, search: e.target.value });
  }

  function handleCategory(e: ChangeEvent<HTMLSelectElement>) {
    onChange({
      ...filters,
      category: e.target.value as ExpenseFilters["category"]
    });
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <input
        type="search"
        value={filters.search}
        onChange={handleSearch}
        placeholder="Search expenses..."
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
      />
      <select
        value={filters.category}
        onChange={handleCategory}
        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
      >
        <option value="ALL">All Categories</option>
        <option value="Hardware">Hardware</option>
        <option value="Networking">Networking</option>
        <option value="Print & ICT">Print &amp; ICT</option>
        <option value="Transport">Transport</option>
        <option value="Operations">Operations</option>
      </select>
    </div>
  );
}

interface TableProps {
  items: readonly ExpenseItem[];
  onDelete: (id: string) => void;
}

function ExpenseTable({ items, onDelete }: TableProps) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
        No expenses match the current filter.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
      {items.map((item) => (
        <li
          key={item.id}
          className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="text-sm font-semibold text-slate-900">{item.title}</p>
            <p className="text-xs text-slate-500">
              {item.category} &bull; {item.date}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold text-slate-900">
              {formatNaira(item.amountNaira)}
            </span>
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="text-xs font-semibold text-rose-600 hover:text-rose-800 cursor-pointer"
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

// --- 3. Parent Owning Lifted State ---
export function AlmaSoftExpenseDashboard() {
  const [expenses, setExpenses, recoveredFromCorrupt] = useLocalStorageState<
    ExpenseItem[]
  >(STORAGE_KEY, STARTER_EXPENSES);

  const [filters, setFilters] = useState<ExpenseFilters>({
    category: "ALL",
    search: ""
  });

  const filteredExpenses = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    return expenses.filter((item) => {
      const categoryMatch =
        filters.category === "ALL" || item.category === filters.category;
      const searchMatch =
        q === "" ||
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return categoryMatch && searchMatch;
    });
  }, [expenses, filters]);

  const allTotal = expenses.reduce((sum, item) => sum + item.amountNaira, 0);
  const filteredTotal = filteredExpenses.reduce(
    (sum, item) => sum + item.amountNaira,
    0
  );

  function handleDelete(id: string) {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            AlmaSoft Expense Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Shared <code>filters</code> and <code>expenses</code> state lifted to the parent, backed by{" "}
            <code>useLocalStorageState</code>.
          </p>
        </header>

        {recoveredFromCorrupt && (
          <div
            role="status"
            className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-900"
          >
            Recovered from invalid or partial saved storage data.
          </div>
        )}

        <ExpenseSummary
          filteredTotal={filteredTotal}
          allTotal={allTotal}
          filteredCount={filteredExpenses.length}
          totalCount={expenses.length}
        />

        <ExpenseFilterBar filters={filters} onChange={setFilters} />

        <ExpenseTable items={filteredExpenses} onDelete={handleDelete} />
      </div>
    </div>
  );
}

export default AlmaSoftExpenseDashboard;
