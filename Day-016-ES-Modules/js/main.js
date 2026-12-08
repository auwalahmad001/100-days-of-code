// Import named functions from neighboring modules using relative paths (./)
import { cleanText, formatNaira } from "./formatters.js";
import {
  calculateSubtotal,
  calculateDiscountAmount,
  calculateFinalTotal
} from "./pricing.js";

const form = document.getElementById("quote-form");
const serviceInput = document.getElementById("service-name");
const priceInput = document.getElementById("unit-price");
const qtyInput = document.getElementById("quantity");
const discountInput = document.getElementById("discount-rate");
const resultBox = document.getElementById("result-box");

function renderQuote() {
  const serviceName = cleanText(serviceInput.value);
  const subtotal = calculateSubtotal(priceInput.value, qtyInput.value);
  const discount = calculateDiscountAmount(subtotal, discountInput.value);
  const finalTotal = calculateFinalTotal(subtotal, discount);

  resultBox.innerHTML = `
    <p><strong>Service:</strong> ${serviceName}</p>
    <p><strong>Subtotal:</strong> ${formatNaira(subtotal)}</p>
    <p><strong>Discount:</strong> -${formatNaira(discount)}</p>
    <p class="text-base font-bold text-slate-900 pt-1">Total Due: ${formatNaira(finalTotal)}</p>
  `;
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  renderQuote();
});

// Show initial quote when page loads
renderQuote();
