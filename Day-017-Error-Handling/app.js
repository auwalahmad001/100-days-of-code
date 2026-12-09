/**
 * Defensive Checks & Error Handling Practice (Beginner Level)
 * Run by opening index.html in a browser and checking DevTools Console (F12).
 */

const STORAGE_KEY = "almasoft_last_quote_v1";

// 1. DOM SELECTION + DEFENSIVE ELEMENT GUARD
const form = document.getElementById("quote-form");
const serviceInput = document.getElementById("service-name");
const priceInput = document.getElementById("unit-price");
const qtyInput = document.getElementById("quantity");
const discountInput = document.getElementById("discount-rate");
const errorBox = document.getElementById("error-box");
const resultBox = document.getElementById("result-box");

// Stop early with a clear console message if HTML IDs were renamed or removed
if (
  !form ||
  !serviceInput ||
  !priceInput ||
  !qtyInput ||
  !discountInput ||
  !errorBox ||
  !resultBox
) {
  console.error("Setup error: One or more required HTML elements were not found.");
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.remove("hidden");
  resultBox.classList.add("hidden");
  console.warn("Handled input/app error:", message);
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function formatNaira(amount) {
  return "₦" + Number(amount).toLocaleString("en-US");
}

// 2. DEFENSIVE INPUT VALIDATION (throws an Error when input is invalid)
function validateAndParseQuoteInput(rawService, rawPrice, rawQty, rawDiscount) {
  const serviceName = String(rawService).trim();
  if (serviceName.length < 2) {
    throw new Error("Please enter a service or item name (at least 2 characters).");
  }

  // Guard empty strings because Number("") turns into 0 in JavaScript
  if (String(rawPrice).trim() === "") {
    throw new Error("Please enter a base price in Naira.");
  }
  const unitPrice = Number(rawPrice);
  if (Number.isNaN(unitPrice) || !Number.isFinite(unitPrice) || unitPrice <= 0) {
    throw new Error("Base price must be a positive number greater than 0.");
  }

  if (String(rawQty).trim() === "") {
    throw new Error("Please enter a quantity.");
  }
  const quantity = Number(rawQty);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw new Error("Quantity must be a whole number of 1 or more.");
  }

  // Allow blank discount to mean 0%, otherwise validate 0..100
  const discountRate =
    String(rawDiscount).trim() === "" ? 0 : Number(rawDiscount);
  if (
    Number.isNaN(discountRate) ||
    !Number.isFinite(discountRate) ||
    discountRate < 0 ||
    discountRate > 100
  ) {
    throw new Error("Discount must be a number between 0 and 100.");
  }

  const subtotal = unitPrice * quantity;
  const discountAmount = (subtotal * discountRate) / 100;
  const total = subtotal - discountAmount;

  return {
    serviceName,
    unitPrice,
    quantity,
    discountRate,
    subtotal,
    discountAmount,
    total
  };
}

// 3. SAFE STORAGE HELPERS WITH try / catch
function saveQuoteSafely(quoteData) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(quoteData));
  } catch (err) {
    // Storage can fail in private browsing or when quota is full
    console.error("Failed to save quote to localStorage:", err);
  }
}

function loadSavedQuoteSafely() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);

    // Defensive check on saved shape in case someone edited localStorage manually
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      typeof parsed.serviceName !== "string" ||
      typeof parsed.total !== "number"
    ) {
      throw new Error("Saved quote data had an unexpected format.");
    }

    return parsed;
  } catch (err) {
    console.warn("Recovering from bad saved quote data:", err.message);
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

function renderQuote(quote) {
  clearError();
  resultBox.classList.remove("hidden");
  resultBox.innerHTML = `
    <p class="text-xs font-semibold uppercase tracking-wide text-blue-700">Quote Summary</p>
    <p><strong>Service:</strong> ${quote.serviceName}</p>
    <p><strong>Subtotal:</strong> ${formatNaira(quote.subtotal)}</p>
    <p><strong>Discount (${quote.discountRate}%):</strong> -${formatNaira(quote.discountAmount)}</p>
    <p class="text-base font-bold text-slate-900 pt-1">Total: ${formatNaira(quote.total)}</p>
  `;
}

// 4. FORM SUBMIT WITH try / catch
if (form) {
  form.addEventListener("submit", function (event) {
    event.preventDefault();

    try {
      const quote = validateAndParseQuoteInput(
        serviceInput.value,
        priceInput.value,
        qtyInput.value,
        discountInput.value
      );
      saveQuoteSafely(quote);
      renderQuote(quote);
    } catch (err) {
      // Expected validation/runtime errors are caught and shown cleanly
      showError(err.message || "Something went wrong while calculating the quote.");
    }
  });
}

// Restore last valid quote if available
const restoredQuote = loadSavedQuoteSafely();
if (restoredQuote) {
  serviceInput.value = restoredQuote.serviceName;
  priceInput.value = restoredQuote.unitPrice;
  qtyInput.value = restoredQuote.quantity;
  discountInput.value = restoredQuote.discountRate;
  renderQuote(restoredQuote);
}
