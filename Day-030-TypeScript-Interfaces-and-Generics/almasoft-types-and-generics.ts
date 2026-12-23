// almasoft-types-and-generics.ts — Interfaces, Type Aliases, Generics & Utility Types

// --- 1. Interfaces (Extensible Object Shapes) ---
export interface BaseEntity {
  readonly id: string;
  readonly createdAt: string; // ISO date or YYYY-MM-DD
}

export interface ExpenseRecord extends BaseEntity {
  title: string;
  amountNaira: number;
  category: ExpenseCategory;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface InventoryItem extends BaseEntity {
  sku: string;
  name: string;
  unitPriceNaira: number;
  quantity: number;
}

// --- 2. Type Aliases (Unions, State & Envelopes) ---
export type ExpenseCategory =
  | "Hardware"
  | "Networking"
  | "Print & ICT"
  | "Transport"
  | "Operations";

export type FilterState = {
  category: ExpenseCategory | "ALL";
  month: string; // "ALL" or "YYYY-MM"
  search: string;
};

export type ApiResult<T> =
  | { ok: true; data: T; status: number }
  | { ok: false; error: string; status?: number };

export type StorageEnvelope<T> = {
  version: number;
  savedAt: string;
  items: ReadonlyArray<T>;
  filters: FilterState;
};

// --- 3. Utility Types Derived from Interfaces ---
export type NewExpenseInput = Omit<ExpenseRecord, "id" | "createdAt">;
export type ExpensePatch = Partial<Omit<ExpenseRecord, "id" | "createdAt">>;
export type ExpenseRowSummary = Pick<ExpenseRecord, "id" | "title" | "amountNaira" | "category">;
export type FrozenExpense = Readonly<ExpenseRecord>;
export type CategoryBudgetMap = Record<ExpenseCategory, number>;

export const DEFAULT_CATEGORY_BUDGETS: CategoryBudgetMap = {
  Hardware: 250000,
  Networking: 150000,
  "Print & ICT": 80000,
  Transport: 60000,
  Operations: 100000
};

// --- 4. Generic Helpers ---
export function updateById<T extends { readonly id: string }>(
  items: readonly T[],
  targetId: string,
  patch: Partial<Omit<T, "id">>
): T[] {
  return items.map((item) =>
    item.id === targetId ? { ...item, ...patch } : item
  );
}

export function groupByKey<T, K extends string>(
  items: readonly T[],
  getKey: (item: T) => K
): Map<K, T[]> {
  const grouped = new Map<K, T[]>();

  for (const item of items) {
    const key = getKey(item);
    const bucket = grouped.get(key) ?? [];
    grouped.set(key, [...bucket, item]);
  }

  return grouped;
}

export function parseStorageEnvelope<T>(
  rawJson: string,
  isValidItem: (value: unknown) => value is T
): ApiResult<StorageEnvelope<T>> {
  try {
    const parsed = JSON.parse(rawJson) as Partial<StorageEnvelope<T>>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      typeof parsed.version !== "number" ||
      !Array.isArray(parsed.items)
    ) {
      return { ok: false, error: "Invalid storage envelope shape." };
    }

    const validItems = parsed.items.filter(isValidItem);
    return {
      ok: true,
      status: 200,
      data: {
        version: parsed.version,
        savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : "",
        items: validItems,
        filters: parsed.filters ?? { category: "ALL", month: "ALL", search: "" }
      }
    };
  } catch {
    return { ok: false, error: "Malformed JSON in storage." };
  }
}

// --- 5. Example Usage ---
export function toExpenseSummary(expense: FrozenExpense): ExpenseRowSummary {
  const { id, title, amountNaira, category } = expense;
  return { id, title, amountNaira, category };
}

export function createExpenseRecord(
  input: NewExpenseInput,
  id: string,
  createdAt: string
): ExpenseRecord {
  return {
    id,
    createdAt,
    ...input
  };
}

export function applyExpenseEdit(
  expenses: readonly ExpenseRecord[],
  id: string,
  patch: ExpensePatch
): ExpenseRecord[] {
  return updateById(expenses, id, patch);
}

export function groupExpensesByCategory(
  expenses: readonly ExpenseRecord[]
): Map<ExpenseCategory, ExpenseRecord[]> {
  return groupByKey(expenses, (item) => item.category);
}
