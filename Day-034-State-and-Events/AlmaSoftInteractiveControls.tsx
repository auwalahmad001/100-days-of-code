import { useState, type ChangeEvent, type FormEvent } from "react";

type ServiceCategory = "Hardware" | "Networking" | "Print & ICT" | "Operations";

interface QuoteEntry {
  id: string;
  serviceName: string;
  category: ServiceCategory;
  quantity: number;
  unitPriceNaira: number;
  discountPercent: number;
  totalNaira: number;
  includeVat: boolean;
}

const SERVICE_RATES: Record<ServiceCategory, number> = {
  Hardware: 36000,
  Networking: 18500,
  "Print & ICT": 9200,
  Operations: 15000
};

function formatNaira(amount: number): string {
  return "₦" + Math.max(0, Math.round(amount)).toLocaleString("en-US");
}

export function AlmaSoftInteractiveControls() {
  // 1. Interactive Counter State
  const [count, setCount] = useState<number>(1);
  const [step, setStep] = useState<number>(1);

  // 2. Controlled Form State
  const [serviceName, setServiceName] = useState<string>("Cat6 Cabling & Testing");
  const [category, setCategory] = useState<ServiceCategory>("Networking");
  const [unitPriceInput, setUnitPriceInput] = useState<string>(
    String(SERVICE_RATES.Networking)
  );
  const [discountInput, setDiscountInput] = useState<string>("0");
  const [includeVat, setIncludeVat] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  // 3. Saved Quotes List State
  const [quotes, setQuotes] = useState<QuoteEntry[]>([]);

  // Derived calculations (no extra state needed)
  const parsedUnitPrice = Number(unitPriceInput);
  const safeUnitPrice =
    Number.isFinite(parsedUnitPrice) && parsedUnitPrice > 0 ? parsedUnitPrice : 0;

  const parsedDiscount = Number(discountInput);
  const safeDiscount =
    Number.isFinite(parsedDiscount)
      ? Math.min(100, Math.max(0, parsedDiscount))
      : 0;

  const subtotalNaira = count * safeUnitPrice;
  const discountedNaira = subtotalNaira * (1 - safeDiscount / 100);
  const totalNaira = includeVat ? discountedNaira * 1.075 : discountedNaira;

  // Counter handlers
  function handleIncrement() {
    setCount((prev) => prev + step);
  }

  function handleDecrement() {
    setCount((prev) => Math.max(1, prev - step));
  }

  function handleResetCounter() {
    setCount(1);
    setStep(1);
  }

  // Controlled input handlers
  function handleCategoryChange(e: ChangeEvent<HTMLSelectElement>) {
    const nextCategory = e.target.value as ServiceCategory;
    setCategory(nextCategory);
    setUnitPriceInput(String(SERVICE_RATES[nextCategory]));
    setErrorMessage("");
  }

  function handleStepChange(e: ChangeEvent<HTMLSelectElement>) {
    setStep(Number(e.target.value));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmedName = serviceName.trim();

    if (trimmedName.length < 2) {
      setErrorMessage("Enter a service or item name (at least 2 characters).");
      return;
    }
    if (safeUnitPrice <= 0) {
      setErrorMessage("Enter a valid Naira unit price greater than ₦0.");
      return;
    }

    const newEntry: QuoteEntry = {
      id: `q_${Date.now()}`,
      serviceName: trimmedName,
      category,
      quantity: count,
      unitPriceNaira: Math.round(safeUnitPrice),
      discountPercent: safeDiscount,
      totalNaira: Math.round(totalNaira),
      includeVat
    };

    setQuotes((prev) => [newEntry, ...prev]);
    setErrorMessage("");
  }

  function handleRemoveQuote(id: string) {
    setQuotes((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            AlmaSoft Interactive Counter &amp; Controlled Quote Builder
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Practice <code>useState</code>, functional updates, controlled inputs, and form events.
          </p>
        </header>

        {/* Interactive Counter Card */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
                Quantity Counter
              </h2>
              <p className="text-xs text-slate-500">
                Drives the item count in the controlled quote form below.
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-bold text-blue-700 border border-blue-200">
              Count: {count}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDecrement}
              disabled={count <= 1}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
            >
              -{step}
            </button>
            <button
              type="button"
              onClick={handleIncrement}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              +{step}
            </button>
            <label className="ml-auto flex items-center gap-2 text-xs font-semibold text-slate-700">
              Step
              <select
                value={step}
                onChange={handleStepChange}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              >
                <option value={1}>1</option>
                <option value={5}>5</option>
                <option value={10}>10</option>
              </select>
            </label>
            <button
              type="button"
              onClick={handleResetCounter}
              className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Reset
            </button>
          </div>
        </section>

        {/* Controlled Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
            Controlled Service Quote Form
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Service / Item Name
              </label>
              <input
                type="text"
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category (syncs default rate)
              </label>
              <select
                value={category}
                onChange={handleCategoryChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Networking">Networking</option>
                <option value="Hardware">Hardware</option>
                <option value="Print & ICT">Print &amp; ICT</option>
                <option value="Operations">Operations</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Unit Price (₦)
              </label>
              <input
                type="number"
                min={1}
                value={unitPriceInput}
                onChange={(e) => setUnitPriceInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Discount (%)
              </label>
              <input
                type="number"
                min={0}
                max={100}
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={includeVat}
              onChange={(e) => setIncludeVat(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-blue-600"
            />
            Apply 7.5% VAT estimate
          </label>

          {errorMessage && (
            <p role="alert" className="text-xs font-semibold text-rose-600">
              {errorMessage}
            </p>
          )}

          <div className="flex flex-col gap-3 rounded-xl bg-slate-50 border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-600 space-y-0.5">
              <p>Subtotal ({count} units): <strong>{formatNaira(subtotalNaira)}</strong></p>
              <p>Estimated Total: <strong className="text-sm text-slate-900">{formatNaira(totalNaira)}</strong></p>
            </div>
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Save Quote
            </button>
          </div>
        </form>

        {/* Saved Quotes List */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
              Saved Quotes
            </h2>
            <span className="text-xs text-slate-500">{quotes.length} items</span>
          </div>

          {quotes.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-500">
              No quotes saved yet. Adjust the counter or form and click <strong>Save Quote</strong>.
            </p>
          ) : (
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
              {quotes.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.serviceName} &times; {item.quantity}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.category} &bull; {item.discountPercent}% off
                      {item.includeVat ? " • VAT incl." : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-slate-900">
                      {formatNaira(item.totalNaira)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveQuote(item.id)}
                      className="text-xs font-semibold text-rose-600 hover:text-rose-800 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default AlmaSoftInteractiveControls;
