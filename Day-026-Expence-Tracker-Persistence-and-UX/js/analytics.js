import { CATEGORIES } from "./storage.js";

export function getLocalTodayIso(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatNaira(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "₦0";
  return "₦" + Math.round(num).toLocaleString("en-US");
}

export function formatDisplayDate(isoDate) {
  if (typeof isoDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return "Invalid date";
  }
  const [year, month, day] = isoDate.split("-").map(Number);
  const parsed = new Date(year, month - 1, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return "Invalid date";
  }
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export function getMonthKey(isoDate) {
  return formatDisplayDate(isoDate) === "Invalid date"
    ? "unknown"
    : isoDate.slice(0, 7);
}

export function getAvailableMonths(expenses) {
  const months = new Set();
  for (const item of expenses) {
    const key = getMonthKey(item.date);
    if (key !== "unknown") months.add(key);
  }
  return [...months].sort().reverse();
}

export function filterExpenses(expenses, filters) {
  const query = String(filters?.search || "").trim().toLowerCase();

  return expenses.filter((item) => {
    const matchesCategory =
      !filters?.category ||
      filters.category === "ALL" ||
      item.category === filters.category;

    const matchesMonth =
      !filters?.month ||
      filters.month === "ALL" ||
      getMonthKey(item.date) === filters.month;

    const matchesSearch =
      query === "" ||
      item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      String(item.notes || "").toLowerCase().includes(query);

    return matchesCategory && matchesMonth && matchesSearch;
  });
}

export function summarizeExpenses(expenses) {
  const categoryTotals = new Map();
  for (const cat of CATEGORIES) {
    categoryTotals.set(cat, 0);
  }

  const activeCategories = new Set();
  const activeMonths = new Set();

  let totalSpend = 0;
  let maxExpense = 0;

  for (const item of expenses) {
    const amount = Math.max(0, Math.round(Number(item.amount) || 0));
    totalSpend += amount;
    maxExpense = Math.max(maxExpense, amount);

    activeCategories.add(item.category);
    const monthKey = getMonthKey(item.date);
    if (monthKey !== "unknown") activeMonths.add(monthKey);

    categoryTotals.set(
      item.category,
      (categoryTotals.get(item.category) || 0) + amount
    );
  }

  const avgExpense =
    expenses.length > 0 ? Math.round(totalSpend / expenses.length) : 0;

  return {
    totalSpend,
    avgExpense,
    maxExpense,
    entryCount: expenses.length,
    uniqueCategoryCount: activeCategories.size,
    uniqueMonthCount: activeMonths.size,
    categoryTotals
  };
}
