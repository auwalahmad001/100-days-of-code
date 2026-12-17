import { CATEGORIES } from "./storage.js";

export function formatNaira(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "₦0";
  return "₦" + Math.round(num).toLocaleString("en-US");
}

export function formatDisplayDate(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "Invalid date";
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

export function getMonthKey(isoDate) {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "unknown";
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function filterByCategory(expenses, selectedCategory) {
  if (!selectedCategory || selectedCategory === "ALL") {
    return [...expenses];
  }
  return expenses.filter((item) => item.category === selectedCategory);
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
    const safeAmount = Math.max(0, Math.round(Number(item.amount) || 0));
    totalSpend += safeAmount;
    maxExpense = Math.max(maxExpense, safeAmount);

    activeCategories.add(item.category);
    activeMonths.add(getMonthKey(item.date));

    const prev = categoryTotals.get(item.category) || 0;
    categoryTotals.set(item.category, prev + safeAmount);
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
