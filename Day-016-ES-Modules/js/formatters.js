// Named exports: export specific functions so other files can import them by name

export function cleanText(value) {
  const trimmed = String(value).trim();
  return trimmed === "" ? "Standard ICT Service" : trimmed;
}

export function formatNaira(amount) {
  const safeNumber = Number(amount);
  if (Number.isNaN(safeNumber)) {
    return "₦0";
  }
  return "₦" + safeNumber.toLocaleString("en-US");
}
