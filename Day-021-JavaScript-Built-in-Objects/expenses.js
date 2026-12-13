/**
 * Beginner Practice: Expense Summary with Map, Set, Math, and Date
 * Environment: Browser (open index.html)
 */

const form = document.getElementById("expense-form");
const titleInput = document.getElementById("expense-title");
const amountInput = document.getElementById("expense-amount");
const categoryInput = document.getElementById("expense-category");
const dateInput = document.getElementById("expense-date");

const kpisEl = document.getElementById("kpis");
const categoryBreakdownEl = document.getElementById("category-breakdown");
const expenseListEl = document.getElementById("expense-list");

// Default date input to today using Date
const todayIso = new Date().toISOString().slice(0, 10);
dateInput.value = todayIso;

// Starter expenses in Naira (₦)
const expenses = [
  { id: 1, title: "Cat6 Cable Roll", amount: 18500, category: "Networking", date: "2026-12-02" },
  { id: 2, title: "A4 Paper & Ink", amount: 9200, category: "Print & ICT", date: "2026-12-05" },
  { id: 3, title: "Sabon Gari Dispatch Ride", amount: 2500, category: "Transport", date: "2026-12-08" },
  { id: 4, title: "256GB SATA SSD", amount: 36000, category: "Hardware", date: "2026-12-11" }
];

function formatNaira(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return "₦0";
  return "₦" + Math.round(num).toLocaleString("en-US");
}

function formatReadableDate(dateStr) {
  const parsed = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(parsed.getTime())) return "Invalid date";
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function getMonthKey(dateStr) {
  const parsed = new Date(dateStr + "T00:00:00");
  if (Number.isNaN(parsed.getTime())) return "unknown";
  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function renderSummary() {
  // 1. Map to accumulate total Naira per category
  const totalsByCategory = new Map();

  // 2. Set to collect unique categories and unique active months
  const uniqueCategories = new Set();
  const activeMonths = new Set();

  let grandTotal = 0;
  let highestExpense = 0;
  let lowestExpense = expenses.length > 0 ? Infinity : 0;

  for (let i = 0; i < expenses.length; i++) {
    const item = expenses[i];
    const cleanAmount = Math.max(0, Number(item.amount) || 0);

    grandTotal += cleanAmount;
    highestExpense = Math.max(highestExpense, cleanAmount);
    lowestExpense = Math.min(lowestExpense, cleanAmount);

    uniqueCategories.add(item.category);
    activeMonths.add(getMonthKey(item.date));

    const previousTotal = totalsByCategory.get(item.category) || 0;
    totalsByCategory.set(item.category, previousTotal + cleanAmount);
  }

  const averageExpense =
    expenses.length > 0 ? Math.round(grandTotal / expenses.length) : 0;
  const safeLowest = lowestExpense === Infinity ? 0 : lowestExpense;

  // Render KPI cards using Math & Set sizes
  kpisEl.innerHTML = `
    <div class="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Total Spend</p>
      <p class="text-lg font-bold mt-0.5">${formatNaira(grandTotal)}</p>
    </div>
    <div class="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Avg / High / Low</p>
      <p class="text-xs font-semibold mt-1">${formatNaira(averageExpense)} &bull; ${formatNaira(highestExpense)} &bull; ${formatNaira(safeLowest)}</p>
    </div>
    <div class="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Unique Categories (Set)</p>
      <p class="text-lg font-bold mt-0.5">${uniqueCategories.size}</p>
    </div>
    <div class="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Active Months (Set)</p>
      <p class="text-lg font-bold mt-0.5">${activeMonths.size}</p>
    </div>
  `;

  // Render category breakdown from Map entries
  let categoryHtml = "";
  for (const [categoryName, categoryTotal] of totalsByCategory.entries()) {
    categoryHtml += `
      <div class="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-slate-50 border border-slate-200">
        <span class="font-medium">${categoryName}</span>
        <span class="font-bold">${formatNaira(categoryTotal)}</span>
      </div>
    `;
  }
  categoryBreakdownEl.innerHTML =
    categoryHtml || `<p class="text-slate-500">No category totals yet.</p>`;

  // Render individual rows
  let rowsHtml = "";
  for (let i = 0; i < expenses.length; i++) {
    const item = expenses[i];
    rowsHtml += `
      <li class="flex items-center justify-between gap-3 px-4 py-3 bg-white">
        <div>
          <p class="font-semibold text-sm">${item.title}</p>
          <p class="text-xs text-slate-500">${item.category} &bull; ${formatReadableDate(item.date)}</p>
        </div>
        <span class="font-bold text-sm text-slate-900">${formatNaira(item.amount)}</span>
      </li>
    `;
  }
  expenseListEl.innerHTML =
    rowsHtml || `<li class="p-4 text-sm text-slate-500">No expenses added yet.</li>`;
}

form.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value || todayIso;

  if (title === "" || !Number.isFinite(amount) || amount <= 0) {
    return;
  }

  expenses.push({
    id: Date.now(),
    title,
    amount: Math.round(amount),
    category,
    date
  });

  titleInput.value = "";
  amountInput.value = "";
  renderSummary();
});

renderSummary();
