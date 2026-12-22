// almasoft-domain.ts — AlmaSoft Domain Models & Validation Helpers

// --- 1. Literals, Unions, Arrays & Tuples ---
export type CurrencyCode = "NGN";

export type ExpenseCategory =
  | "Hardware"
  | "Networking"
  | "Print & ICT"
  | "Transport"
  | "Operations";

export type PaymentMethod = "cash" | "transfer" | "pos";

export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";

export const EXPENSE_CATEGORIES: readonly ExpenseCategory[] = [
  "Hardware",
  "Networking",
  "Print & ICT",
  "Transport",
  "Operations"
];

export const PAYMENT_METHODS: readonly PaymentMethod[] = ["cash", "transfer", "pos"];

// Fixed-length tuple for Naira money pairs and [ok, payload/error] results
export type NairaMoneyTuple = [amountNaira: number, currency: CurrencyCode];

export type ValidationResult<T> =
  | readonly [ok: true, value: T]
  | readonly [ok: false, error: string];

export interface ExpenseRecord {
  readonly id: string;
  title: string;
  amountNaira: number;
  currency: CurrencyCode;
  category: ExpenseCategory;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface InventoryItem {
  readonly sku: string;
  name: string;
  unitPriceNaira: number;
  quantity: number;
  reorderThreshold: number;
}

// --- 2. Type Narrowing Guards ---
export function isExpenseCategory(value: unknown): value is ExpenseCategory {
  return (
    typeof value === "string" &&
    (EXPENSE_CATEGORIES as readonly string[]).includes(value)
  );
}

export function isPaymentMethod(value: unknown): value is PaymentMethod {
  return (
    typeof value === "string" &&
    (PAYMENT_METHODS as readonly string[]).includes(value)
  );
}

export function isIsoDateString(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [y, m, d] = value.split("-").map(Number);
  const check = new Date(y, m - 1, d);
  return (
    check.getFullYear() === y &&
    check.getMonth() === m - 1 &&
    check.getDate() === d
  );
}

export function classifyStockStatus(item: InventoryItem): StockStatus {
  if (item.quantity <= 0) {
    return "out_of_stock";
  }
  if (item.quantity <= item.reorderThreshold) {
    return "low_stock";
  }
  return "in_stock";
}

// --- 3. Validation Helpers Returning Tuples ---
export function validateExpenseInput(
  input: unknown,
  id: string
): ValidationResult<ExpenseRecord> {
  if (typeof input !== "object" || input === null) {
    return [false, "Expense payload must be an object."];
  }

  const record = input as Record<string, unknown>;

  const rawTitle = record.title;
  if (typeof rawTitle !== "string" || rawTitle.trim().length < 2) {
    return [false, "Title must be at least 2 characters."];
  }

  const rawAmount = record.amountNaira;
  if (
    typeof rawAmount !== "number" ||
    !Number.isFinite(rawAmount) ||
    !Number.isInteger(rawAmount) ||
    rawAmount <= 0
  ) {
    return [false, "Amount must be a positive whole Naira integer."];
  }

  if (!isExpenseCategory(record.category)) {
    return [false, "Invalid expense category."];
  }

  if (!isPaymentMethod(record.paymentMethod)) {
    return [false, "Invalid payment method (use cash, transfer, or pos)."];
  }

  if (!isIsoDateString(record.date)) {
    return [false, "Date must be a valid YYYY-MM-DD calendar date."];
  }

  let notes: string | undefined;
  if (typeof record.notes === "string") {
    const trimmed = record.notes.trim();
    if (trimmed.length > 0) {
      notes = trimmed;
    }
  }

  const normalized: ExpenseRecord = {
    id,
    title: rawTitle.trim(),
    amountNaira: rawAmount,
    currency: "NGN",
    category: record.category,
    paymentMethod: record.paymentMethod,
    date: record.date,
    ...(notes !== undefined ? { notes } : {})
  };

  return [true, normalized];
}

export function validateInventoryItem(input: unknown): ValidationResult<InventoryItem> {
  if (typeof input !== "object" || input === null) {
    return [false, "Inventory payload must be an object."];
  }

  const raw = input as Record<string, unknown>;
  if (typeof raw.sku !== "string" || raw.sku.trim().length < 2) {
    return [false, "SKU must be at least 2 characters."];
  }
  if (typeof raw.name !== "string" || raw.name.trim().length < 2) {
    return [false, "Item name must be at least 2 characters."];
  }
  if (
    typeof raw.unitPriceNaira !== "number" ||
    !Number.isFinite(raw.unitPriceNaira) ||
    raw.unitPriceNaira < 0
  ) {
    return [false, "Unit price must be a non-negative number."];
  }
  if (
    typeof raw.quantity !== "number" ||
    !Number.isInteger(raw.quantity) ||
    raw.quantity < 0
  ) {
    return [false, "Quantity must be a non-negative integer."];
  }
  if (
    typeof raw.reorderThreshold !== "number" ||
    !Number.isInteger(raw.reorderThreshold) ||
    raw.reorderThreshold < 0
  ) {
    return [false, "Reorder threshold must be a non-negative integer."];
  }

  return [
    true,
    {
      sku: raw.sku.trim().toUpperCase(),
      name: raw.name.trim(),
      unitPriceNaira: Math.round(raw.unitPriceNaira),
      quantity: raw.quantity,
      reorderThreshold: raw.reorderThreshold
    }
  ];
}

// --- 4. Exhaustive Narrowing Example ---
export function describeStockAction(item: InventoryItem): string {
  const status = classifyStockStatus(item);
  const moneyTuple: NairaMoneyTuple = [item.unitPriceNaira * item.quantity, "NGN"];

  switch (status) {
    case "out_of_stock":
      return `${item.sku}: Out of stock — reorder immediately.`;
    case "low_stock":
      return `${item.sku}: Low stock (${item.quantity} left) — value ₦${moneyTuple[0].toLocaleString("en-US")}.`;
    case "in_stock":
      return `${item.sku}: Healthy stock (${item.quantity} units).`;
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export function collectValidExpenses(
  rawItems: unknown[],
  makeId: (index: number) => string
): readonly [ExpenseRecord[], string[]] {
  if (!Array.isArray(rawItems)) {
    return [[], ["Input list must be an array."]];
  }

  const valid: ExpenseRecord[] = [];
  const errors: string[] = [];

  rawItems.forEach((entry, idx) => {
    const result = validateExpenseInput(entry, makeId(idx));
    if (result[0]) {
      valid.push(result[1]);
    } else {
      errors.push(`Row ${idx + 1}: ${result[1]}`);
    }
  });

  return [valid, errors];
}
