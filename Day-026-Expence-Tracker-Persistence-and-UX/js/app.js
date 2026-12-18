import {
  CATEGORIES,
  DEFAULT_FILTERS,
  clearStoredState,
  isValidExpense,
  loadState,
  saveState
} from "./storage.js";
import { validateExpenseFields } from "./validators.js";
import {
  filterExpenses,
  formatDisplayDate,
  formatNaira,
  getAvailableMonths,
  summarizeExpenses
} from "./analytics.js";

const els = {
  statusPill: document.getElementById("status-pill"),
  exportBtn: document.getElementById("export-json-btn"),
  importInput: document.getElementById("import-json-input"),
  clearAllBtn: document.getElementById("clear-all-btn"),
  noticeBanner: document.getElementById("notice-banner"),
  noticeText: document.getElementById("notice-text"),
  dismissNoticeBtn: document.getElementById("dismiss-notice-btn"),

  form: document.getElementById("expense-form"),
  formHeading: document.getElementById("form-heading"),
  cancelEditBtn: document.getElementById("cancel-edit-btn"),
  titleInput: document.getElementById("title-input"),
  amountInput: document.getElementById("amount-input"),
  categoryInput: document.getElementById("category-input"),
  dateInput: document.getElementById("date-input"),
  notesInput: document.getElementById("notes-input"),
  submitBtn: document.getElementById("submit-btn"),
  formSummaryError: document.getElementById("form-summary-error"),

  fieldErrors: {
    title: document.getElementById("title-error"),
    amount: document.getElementById("amount-error"),
    category: document.getElementById("category-error"),
    date: document.getElementById("date-error")
  },

  summaryKpis: document.getElementById("summary-kpis"),
  searchFilter: document.getElementById("search-filter"),
  categoryFilter: document.getElementById("category-filter"),
  monthFilter: document.getElementById("month-filter"),
  resetFiltersBtn: document.getElementById("reset-filters-btn"),
  categoryTotals: document.getElementById("category-totals"),
  visibleCount: document.getElementById("visible-count"),
  emptyState: document.getElementById("empty-state"),
  expenseList: document.getElementById("expense-list")
};

const todayIso = new Date().toISOString().slice(0, 10);
els.dateInput.max = todayIso;
els.dateInput.value = todayIso;

const initial = loadState();
let expenses = initial.expenses;
let filters = { ...initial.filters };
let editingId = null;

function showNotice(message) {
  if (!message) {
    els.noticeBanner.classList.add("hidden");
    return;
  }
  els.noticeText.textContent = message;
  els.noticeBanner.classList.remove("hidden");
}

function setStatus(label) {
  els.statusPill.textContent = label;
}

function persist() {
  const res = saveState(expenses, filters);
  if (!res.ok) {
    showNotice(res.error);
    setStatus("Storage Warning");
  } else {
    setStatus("Synced");
  }
}

function setFieldErrors(errors = {}) {
  const map = [
    ["title", els.titleInput],
    ["amount", els.amountInput],
    ["category", els.categoryInput],
    ["date", els.dateInput]
  ];

  for (const [key, input] of map) {
    const msg = errors[key] || "";
    const errorEl = els.fieldErrors[key];
    if (errorEl) {
      errorEl.textContent = msg;
      errorEl.classList.toggle("hidden", !msg);
    }
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    input.classList.toggle("border-rose-500", Boolean(msg));
    input.classList.toggle("border-slate-300", !msg);
  }
}

function clearValidationUi() {
  setFieldErrors({});
  els.formSummaryError.textContent = "";
  els.formSummaryError.classList.add("hidden");
}

function resetForm() {
  editingId = null;
  els.form.reset();
  els.dateInput.value = todayIso;
  els.categoryInput.value = CATEGORIES[0];
  els.formHeading.textContent = "Add New Expense";
  els.submitBtn.textContent = "Add Expense";
  els.cancelEditBtn.classList.add("hidden");
  clearValidationUi();
}

function collectFormValues() {
  return {
    title: els.titleInput.value,
    amount: els.amountInput.value,
    category: els.categoryInput.value,
    date: els.dateInput.value,
    notes: els.notesInput.value
  };
}

function runFieldValidation(showSummary = false) {
  const result = validateExpenseFields(collectFormValues(), todayIso);
  setFieldErrors(result.errors);
  if (showSummary && !result.isValid) {
    els.formSummaryError.textContent = "Please fix the highlighted fields above.";
    els.formSummaryError.classList.remove("hidden");
  } else if (result.isValid) {
    els.formSummaryError.classList.add("hidden");
  }
  return result;
}

function syncFilterControls() {
  els.searchFilter.value = filters.search;
  els.categoryFilter.value = filters.category;

  const months = getAvailableMonths(expenses);
  const currentMonth = filters.month;
  els.monthFilter.innerHTML = `<option value="ALL">All Months</option>`;

  for (const m of months) {
    const opt = document.createElement("option");
    opt.value = m;
    opt.textContent = formatDisplayDate(`${m}-01`).replace(/^\d+\s/, "");
    els.monthFilter.appendChild(opt);
  }

  els.monthFilter.value = months.includes(currentMonth) ? currentMonth : "ALL";
  filters.month = els.monthFilter.value;
}

function renderSummary(stats) {
  els.summaryKpis.innerHTML = `
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Total Spend</p>
      <p class="text-lg font-bold mt-0.5">${formatNaira(stats.totalSpend)}</p>
    </div>
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Avg / Highest</p>
      <p class="text-xs font-semibold mt-1">${formatNaira(stats.avgExpense)} &bull; ${formatNaira(stats.maxExpense)}</p>
    </div>
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Categories Used</p>
      <p class="text-lg font-bold mt-0.5">${stats.uniqueCategoryCount} / ${CATEGORIES.length}</p>
    </div>
    <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
      <p class="text-xs text-slate-500">Entries / Months</p>
      <p class="text-xs font-semibold mt-1">${stats.entryCount} items &bull; ${stats.uniqueMonthCount} mo</p>
    </div>
  `;

  els.categoryTotals.innerHTML = "";
  for (const [catName, total] of stats.categoryTotals.entries()) {
    const active = filters.category === catName;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-left cursor-pointer ${
      active
        ? "bg-blue-50 border-blue-400 text-blue-900"
        : "bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100"
    }`;
    btn.innerHTML = `<span class="font-medium truncate">${catName}</span><span class="font-bold shrink-0">${formatNaira(total)}</span>`;
    btn.addEventListener("click", () => {
      filters = { ...filters, category: active ? "ALL" : catName };
      syncFilterControls();
      persist();
      render();
    });
    els.categoryTotals.appendChild(btn);
  }
}

function renderList(visibleItems) {
  els.visibleCount.textContent =
    visibleItems.length === 1 ? "1 entry shown" : `${visibleItems.length} entries shown`;

  els.expenseList.innerHTML = "";
  if (visibleItems.length === 0) {
    els.emptyState.classList.remove("hidden");
    return;
  }
  els.emptyState.classList.add("hidden");

  for (const item of visibleItems) {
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

    const amountEl = document.createElement("span");
    amountEl.className = "font-bold text-sm text-slate-900";
    amountEl.textContent = formatNaira(item.amount);

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.textContent = "Edit";
    editBtn.className = "text-xs font-semibold text-blue-600 hover:text-blue-800 px-2 py-1 cursor-pointer";
    editBtn.addEventListener("click", () => {
      const target = expenses.find((e) => e.id === item.id);
      if (!target) return;
      editingId = target.id;
      els.titleInput.value = target.title;
      els.amountInput.value = String(target.amount);
      els.categoryInput.value = target.category;
      els.dateInput.value = target.date;
      els.notesInput.value = target.notes || "";
      els.formHeading.textContent = `Editing: ${target.title}`;
      els.submitBtn.textContent = "Save Changes";
      els.cancelEditBtn.classList.remove("hidden");
      clearValidationUi();
      els.titleInput.focus();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "text-xs font-semibold text-rose-600 hover:text-rose-800 px-2 py-1 cursor-pointer";
    deleteBtn.addEventListener("click", () => {
      expenses = expenses.filter((e) => e.id !== item.id);
      if (editingId === item.id) resetForm();
      syncFilterControls();
      persist();
      render();
    });

    actions.append(amountEl, editBtn, deleteBtn);
    li.append(info, actions);
    els.expenseList.appendChild(li);
  }
}

function render() {
  const filtered = filterExpenses(expenses, filters);
  renderSummary(summarizeExpenses(filtered));
  renderList(filtered);
}

// Form validation events
for (const input of [els.titleInput, els.amountInput, els.dateInput]) {
  input.addEventListener("blur", () => runFieldValidation(false));
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") {
      runFieldValidation(false);
    }
  });
}

els.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = runFieldValidation(true);
  if (!result.isValid) return;

  if (editingId) {
    expenses = expenses.map((item) =>
      item.id === editingId ? { ...item, ...result.value } : item
    );
  } else {
    expenses = [{ id: `exp_${Date.now()}`, ...result.value }, ...expenses];
  }

  syncFilterControls();
  persist();
  resetForm();
  render();
});

els.cancelEditBtn.addEventListener("click", resetForm);

// Filter events
els.searchFilter.addEventListener("input", () => {
  filters = { ...filters, search: els.searchFilter.value };
  persist();
  render();
});

els.categoryFilter.addEventListener("change", () => {
  filters = { ...filters, category: els.categoryFilter.value };
  persist();
  render();
});

els.monthFilter.addEventListener("change", () => {
  filters = { ...filters, month: els.monthFilter.value };
  persist();
  render();
});

els.resetFiltersBtn.addEventListener("click", () => {
  filters = { ...DEFAULT_FILTERS };
  syncFilterControls();
  persist();
  render();
});

// Export / Import / Clear All
els.exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ expenses, filters }, null, 2)], {
    type: "application/json"
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `almasoft-expenses-${todayIso}.json`;
  link.click();
  URL.revokeObjectURL(url);
});

els.importInput.addEventListener("change", async () => {
  const file = els.importInput.files?.[0];
  if (!file) return;

  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const list = Array.isArray(parsed) ? parsed : parsed?.expenses;
    if (!Array.isArray(list)) {
      throw new Error("JSON file must contain an expenses array.");
    }
    const valid = list.filter(isValidExpense);
    if (valid.length === 0) {
      throw new Error("No valid expense rows found in that file.");
    }
    expenses = valid;
    syncFilterControls();
    persist();
    render();
    showNotice(`Imported ${valid.length} expense record(s).`);
  } catch (err) {
    showNotice(`Import failed: ${err.message}`);
  } finally {
    els.importInput.value = "";
  }
});

els.clearAllBtn.addEventListener("click", () => {
  if (!window.confirm("Clear all saved AlmaSoft expenses from this browser?")) return;
  expenses = [];
  filters = { ...DEFAULT_FILTERS };
  clearStoredState();
  resetForm();
  syncFilterControls();
  render();
  showNotice("Cleared all saved expenses.");
});

els.dismissNoticeBtn.addEventListener("click", () => showNotice(null));

showNotice(initial.notice);
syncFilterControls();
render();
