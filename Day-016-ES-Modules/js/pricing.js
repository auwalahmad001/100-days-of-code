// Pure calculation helpers — no DOM code here, which makes testing and reuse easier

export function calculateSubtotal(unitPrice, quantity) {
  const price = Math.max(0, Number(unitPrice) || 0);
  const qty = Math.max(1, Number(quantity) || 1);
  return price * qty;
}

export function calculateDiscountAmount(subtotal, discountPercent) {
  const rate = Math.min(100, Math.max(0, Number(discountPercent) || 0));
  return (subtotal * rate) / 100;
}

export function calculateFinalTotal(subtotal, discountAmount) {
  return Math.max(0, subtotal - discountAmount);
}
