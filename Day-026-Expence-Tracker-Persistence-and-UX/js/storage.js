export const STORAGE_KEY = "almasoft_expenses_v2";
export const SCHEMA_VERSION = 2;

export const CATEGORIES = [
  "Hardware",
  "Networking",
  "Print & ICT",
  "Transport",
  "Operations"
];

export const DEFAULT_FILTERS = Object.freeze({
  category: "ALL",
  month: "ALL",
  search: ""
});

export const SEED_EXPENSES = [
  {
    id: "exp_101",
    title: "Cat6 Cable Roll",
    amount: 18500,
    category: "Networking",
    date: "2026-12-10",
    notes: "Sabon Gari shop restock"
  },
  {
    id: "exp_102",
    title: "256GB SATA SSD",
    amount: 36000,
    category: "Hardware",
    date: "2026-12-12",
    notes: "Client laptop upgrade"
  },
  {
    id: "exp_103",
    title: "A4 Paper & Printer Ink",
    amount: 9200,
    category: "Print & ICT",
    date: "2026-12-15",
    notes: "Front-desk printing"
  }
];

export function isValidExpense(item) {
  return Boolean(
    item &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      item.id.trim().length > 0 &&
      typeof item.title === "string" &&
      item.title.trim().length >= 2 &&
      typeof item.amount === "number" &&
      Number.isFinite(item.amount) &&
      item.amount > 0 &&
      CATEGORIES.includes(item.category) &&
      typeof item.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(item.date)
  );
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return {
        expenses: [...SEED_EXPENSES],
        filters: { ...DEFAULT_FILTERS },
        notice: null
      };
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Stored state was not a JSON object.");
    }

    const rawExpenses = Array.isArray(parsed.expenses) ? parsed.expenses : [];
    const validExpenses = rawExpenses.filter(isValidExpense);
    const droppedCount = rawExpenses.length - validExpenses.length;

    const rawFilters = parsed.filters && typeof parsed.filters === "object" ? parsed.filters : {};
    const filters = {
      category: CATEGORIES.includes(rawFilters.category) ? rawFilters.category : "ALL",
      month: typeof rawFilters.month === "string" && /^\d{4}-\d{2}$/.test(rawFilters.month) ? rawFilters.month : "ALL",
      search: typeof rawFilters.search === "string" ? rawFilters.search : ""
    };

    const notice =
      droppedCount > 0
        ? `Recovered saved state and skipped ${droppedCount} invalid record(s).`
        : null;

    return { expenses: validExpenses, filters, notice };
  } catch (err) {
    console.warn("Storage recovery triggered:", err.message);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors in restricted contexts
    }
    return {
      expenses: [...SEED_EXPENSES],
      filters: { ...DEFAULT_FILTERS },
      notice: "Saved storage was unreadable, so starter AlmaSoft expenses were restored."
    };
  }
}

export function saveState(expenses, filters) {
  try {
    const payload = {
      version: SCHEMA_VERSION,
      savedAt: new Date().toISOString(),
      expenses,
      filters
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return { ok: true, error: null };
  } catch (err) {
    console.error("Failed to save state to localStorage:", err);
    return {
      ok: false,
      error: "Could not save to browser storage (quota full or private mode)."
    };
  }
}

export function clearStoredState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (err) {
    console.error("Failed to clear localStorage:", err);
    return false;
  }
      }
