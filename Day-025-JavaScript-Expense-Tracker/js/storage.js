const STORAGE_KEY = "almasoft_expenses_v1";

export const CATEGORIES = [
  "Hardware",
  "Networking",
  "Print & ICT",
  "Transport",
  "Operations"
];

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

function isValidExpense(item) {
  return (
    item &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.amount === "number" &&
    Number.isFinite(item.amount) &&
    item.amount > 0 &&
    typeof item.category === "string" &&
    typeof item.date === "string"
  );
}

export function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return [...SEED_EXPENSES];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error("Stored expenses must be an array.");
    }

    return parsed.filter(isValidExpense);
  } catch (err) {
    console.warn("Recovered from storage read issue:", err.message);
    return [...SEED_EXPENSES];
  }
}

export function saveExpenses(expenses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    return true;
  } catch (err) {
    console.error("Failed to save expenses to localStorage:", err);
    return false;
  }
}
