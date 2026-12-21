// almasoft-utils.ts — AlmaSoft TypeScript Utilities 

// --- Types ---
export interface ExpenseRecord {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface ExpenseFilterState {
  category: string;
  month: string; // YYYY-MM or "ALL"
  search: string;
}

// --- Formatters & Dates ---
export function cleanText(value: string): string {
  const trimmed = value.trim();
  return trimmed === "" ? "Standard ICT Service" : trimmed;
}

export function formatNaira(amount: number): string {
  if (!Number.isFinite(amount)) return "₦0";
  return "₦" + Math.round(amount).toLocaleString("en-US");
}

export function getLocalTodayIso(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// --- Pricing Helpers ---
export function calculateSubtotal(unitPrice: number, quantity: number): number {
  const price = Math.max(0, Number.isFinite(unitPrice) ? unitPrice : 0);
  const qty = Math.max(1, Number.isFinite(quantity) ? quantity : 1);
  return price * qty;
}

export function calculateDiscountAmount(subtotal: number, discountPercent: number): number {
  const safeSubtotal = Math.max(0, Number.isFinite(subtotal) ? subtotal : 0);
  const rate = Math.min(100, Math.max(0, Number.isFinite(discountPercent) ? discountPercent : 0));
  return (safeSubtotal * rate) / 100;
}

export function calculateFinalTotal(subtotal: number, discountAmount: number): number {
  const safeDiscount = Math.max(0, Number.isFinite(discountAmount) ? discountAmount : 0);
  return Math.max(0, subtotal - safeDiscount);
}

// --- Expense Filtering ---
export function matchesSearch(record: ExpenseRecord, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (normalized === "") return true;

  const notesText = record.notes ?? "";
  return (
    record.title.toLowerCase().includes(normalized) ||
    record.category.toLowerCase().includes(normalized) ||
    notesText.toLowerCase().includes(normalized)
  );
}

export function filterExpensesByCriteria(
  expenses: ExpenseRecord[],
  filters: ExpenseFilterState
): ExpenseRecord[] {
  const hasCategory = filters.category !== "" && filters.category !== "ALL";
  const hasMonth = filters.month !== "" && filters.month !== "ALL";

  return expenses.filter((item) => {
    const categoryOk = !hasCategory || item.category === filters.category;
    const monthOk = !hasMonth || item.date.slice(0, 7) === filters.month;
    const searchOk = matchesSearch(item, filters.search);
    return categoryOk && monthOk && searchOk;
  });
}
