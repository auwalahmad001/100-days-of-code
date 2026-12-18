import { CATEGORIES } from "./storage.js";

function isValidIsoDate(dateStr) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return false;
  const [y, m, d] = dateStr.split("-").map(Number);
  return (
    parsed.getUTCFullYear() === y &&
    parsed.getUTCMonth() + 1 === m &&
    parsed.getUTCDate() === d
  );
}

export function validateExpenseFields({ title, amount, category, date, notes }, todayIso) {
  const errors = {};

  const trimmedTitle = String(title ?? "").trim();
  if (trimmedTitle.length < 2) {
    errors.title = "Enter a title with at least 2 characters.";
  } else if (trimmedTitle.length > 80) {
    errors.title = "Title must be 80 characters or fewer.";
  }

  const rawAmount = String(amount ?? "").trim();
  const numericAmount = Number(rawAmount);
  if (rawAmount === "" || !Number.isFinite(numericAmount) || numericAmount <= 0) {
    errors.amount = "Enter a valid Naira amount greater than 0.";
  } else if (!Number.isInteger(numericAmount)) {
    errors.amount = "Use whole Naira amounts (no decimals).";
  }

  if (!CATEGORIES.includes(category)) {
    errors.category = "Select one of the listed categories.";
  }

  if (!isValidIsoDate(date)) {
    errors.date = "Enter a valid date (YYYY-MM-DD).";
  } else if (todayIso && date > todayIso) {
    errors.date = "Expense date cannot be in the future.";
  }

  const trimmedNotes = String(notes ?? "").trim();
  if (trimmedNotes.length > 160) {
    errors.notes = "Notes must be 160 characters or fewer.";
  }

  const isValid = Object.keys(errors).length === 0;
  return {
    isValid,
    errors,
    value: {
      title: trimmedTitle,
      amount: numericAmount,
      category,
      date,
      notes: trimmedNotes
    }
  };
}
