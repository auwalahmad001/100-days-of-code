import { CATEGORIES, loadExpenses, saveExpenses } from "./storage.js";
import {
  filterByCategory,
  formatDisplayDate,
  formatNaira,
  summarizeExpenses
} from "./analytics.js";

const form = document.getElementById("expense-form");
const formHeading = document.getElementById("form-heading");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const titleInput = document.getElementById("title-input");
const amountInput = document.getElementById("amount-input");
const categoryInput = document.getElementById("category-input");
const dateInput = document.getElementById("date-input");
const notesInput = document.getElementById("notes-input");
const submitBtn = document.getElementById("submit-btn");
const formError = document.getElementById("form-error");
const statusPill = document.getElementById("status-pill");

const summaryKpis = document.getElementById("summary-kpis");
const categoryFilter = document.getElementById("category-filter");
const categoryTotalsEl = document.getElementById("category-totals");
const visibleCountEl = document.getElementById("visible-count");
const emptyStateEl = document.getElementById("empty-state");
const expenseListEl = document.getElementById("expense-list");

const todayIso = new Date().toISOString().slice(0, 10);
dateInput.value = todayIso;

let expenses = loadExpenses();
let selectedCategory = "ALL";
let editingId = null;

function setFormError(message) {
  if (!message) {
    formError.textContent = "";
    formError.classList.add("hidden");
    return;
  }
  formError.textContent = message;
  formError.classList.remove("hidden");
}

function setStatus(text) {
  statusPill.textContent = text;
}

function resetFormMode() {
  editingId = null;
  form.reset();
  dateInput.value = todayIso;
  categoryInput.value = CATEGORIES[0];
  formHeading.textContent = "Add New Expense";
  submitBtn.textContent = "Add Expense";
  cancelEditBtn.classList.add("hidden");
  setFormError("");
}

function startEditing(expenseId) {
  const target = expenses.find((item) => item.id === expenseId);
  if (!target) return;

  editingId = target.id;
  titleInput.value = target.title;
  amountInput.value = String(target.amount);
  categoryInput.value = target.category;
  dateInput.value = target.date;
  notesInput.value = target.notes || "";

  formHeading.textContent = `Editing: ${target.title}`;
  submitBtn.textContent = "Save Changes";
  cancelEditBtn.classList.remove("hidden");
  setFormError("");
  titleInput.focus();
  setStatus("Editing mode");
}

function deleteExpense(expenseId) {
  expenses = expenses.filter((item) => item.id !== expenseId);
  if (editingId === expenseId) {
    resetFormMode();
  }
  saveExpenses(expenses);
  renderAll();
  setStatus("Deleted entry");
}

function validateFormInput() {
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const category = categoryInput.value;
  const date = dateInput.value;
  const notes = notesInput.value.trim();

  if (title.length < 2) {
    throw new Error("Please enter a title of at least 2 characters.");
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error("Amount must be a positive number greater than ₦0.");
  }
  if (!CATEGORIES.includes(category)) {
    throw new Error("Please choose a valid expense category.");
  }
  if (!date || Number.isNaN(new Date(`${date}T00:00:00`).getTime())) {
    throw new Error("Please select a valid date.");
  }

  return {
    title,
    amount: Math.round(amount),
    category,
    date,
    notes
  };
}

function renderSummary(stats) {
  summaryKpis.innerHTML = `
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Total Spend</p>
      <p class="text-lg font-bold mt-0.5">${formatNaira(stats.totalSpend)}</p>
    </div>
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Average / Highest</p>
      <p class="text-xs font-semibold mt-1">${formatNaira(stats.avgExpense)} &bull; ${formatNaira(stats.maxExpense)}</p>
    </div>
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Active Categories</p>
      <p class="text-lg font-bold mt-0.5">${stats.uniqueCategoryCount} / ${CATEGORIES.length}</p>
    </div>
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Entries / Months</p>
      <p class="text-xs font-semibold mt-1">${stats.entryCount} items &bull; ${stats.uniqueMonthCount} mo</p>
    </div>
  `;

  let catHtml = "";
  for (const [catName, total] of stats.categoryTotals.entries()) {
    const isSelected = selectedCategory === catName;
    catHtml += `
      <button
        type="button"
        data-category="${catName}"
        class="cat-card flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left cursor-pointer ${
          isSelected
            ? "bg-blue-50 border-blue-400 text-blue-900"
            : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100"
        }"
      >
        <span class="font-medium">${catName}</span>
        <span class="font-bold">${formatNaira(total)}</span>
      </button>
    `;
  }
  categoryTotalsEl.innerHTML = catHtml;

  // Clicking a category summary card also filters by that category
  const cards = categoryTotalsEl.querySelectorAll(".cat-card");
  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const clickedCat = card.getAttribute("data-category");
      selectedCategory = selectedCategory === clickedCat ? "ALL" : clickedCat;
      categoryFilter.value = selectedCategory;
      renderList();
      renderSummary(summarizeExpenses(expenses));
    });
  });
}

function renderList() {
  const filtered = filterByCategory(expenses, selectedCategory);
  visibleCountEl.textContent =
    filtered.length === 1 ? "1 entry shown" : `${filtered.length} entries shown`;

  expenseListEl.innerHTML = "";

  if (filtered.length === 0) {
    emptyStateEl.classList.remove("hidden");
    return;
  }

  emptyStateEl.classList.add("hidden");

  for (const item of filtered) {
    const li = document.createElement("li");
    li.className = "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3.5 bg-white";

    const info = document.createElement("div");
    info.innerHTML = `
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-semibold text-sm text-slate-900">${item.title}</span>
        <span class="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
          ${item.category}
        </span>
      </div>
      <p class="text-xs text-slate-500 mt-1">
        ${formatDisplayDate(item.date)}${item.notes ? ` &bull; ${item.notes}` : ""}
      </p>
    `;

    const actions = document.createElement("div");
    actions.className = "flex items-center justify-between sm:justify-end gap-3";

    const price = document.createElement("span");
    price.className = "font-bold text-sm text-slate-900";
    price.textContent = formatNaira(item.amount);

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.textContent = "Edit";
    editBtn.className = "text-xs font-semibold text-blue-600 hover:text-blue-800 px-2 py-1 cursor-pointer";
    editBtn.addEventListener("click", () => startEditing(item.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "text-xs font-semibold text-rose-600 hover:text-rose-800 px-2 py-1 cursor-pointer";
    deleteBtn.addEventListener("click", () => deleteExpense(item.id));

    actions.appendChild(price);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(info);
    li.appendChild(actions);
    expenseListEl.appendChild(li);
  }
}

function renderAll() {
  const stats = summarizeExpenses(expenses);
  renderSummary(stats);
  renderList();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    const cleanData = validateFormInput();

    if (editingId) {
      expenses = expenses.map((item) =>
        item.id === editingId ? { ...item, ...cleanData } : item
      );
      setStatus("Updated entry");
    } else {
      const created = {
        id: `exp_${Date.now()}`,
        ...cleanData
      };
      expenses = [created, ...expenses];
      setStatus("Added entry");
    }

    saveExpenses(expenses);
    resetFormMode();
    renderAll();
  } catch (err) {
    setFormError(err.message);
    setStatus("Check form input");
  }
});

cancelEditBtn.addEventListener("click", () => {
  resetFormMode();
  setStatus("Edit cancelled");
});

categoryFilter.addEventListener("change", () => {
  selectedCategory = categoryFilter.value;
  renderList();
  renderSummary(summarizeExpenses(expenses));
});

renderAll();
