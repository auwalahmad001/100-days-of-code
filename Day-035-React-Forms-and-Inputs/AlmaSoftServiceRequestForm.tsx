import { useState, type ChangeEvent, type FocusEvent, type FormEvent } from "react";

type ServiceType = "Device Repair" | "Networking Setup" | "Print & ICT" | "Custom Software";

interface FormValues {
  clientName: string;
  phone: string;
  email: string;
  serviceType: ServiceType;
  budgetNaira: string;
  description: string;
  agreeToContact: boolean;
}

type FieldName = keyof FormValues;
type FormErrors = Partial<Record<FieldName, string>>;
type TouchedFields = Partial<Record<FieldName, boolean>>;

interface SubmittedRequest {
  id: string;
  clientName: string;
  phone: string;
  email: string;
  serviceType: ServiceType;
  budgetNaira: number;
  description: string;
}

const SERVICE_TYPES: readonly ServiceType[] = [
  "Device Repair",
  "Networking Setup",
  "Print & ICT",
  "Custom Software"
];

const INITIAL_VALUES: FormValues = {
  clientName: "",
  phone: "",
  email: "",
  serviceType: "Device Repair",
  budgetNaira: "",
  description: "",
  agreeToContact: false
};

function formatNaira(amount: number): string {
  return "₦" + Math.round(amount).toLocaleString("en-US");
}

function validateForm(values: FormValues): FormErrors {
  const errors: FormErrors = {};

  if (values.clientName.trim().length < 2) {
    errors.clientName = "Enter the client's full name (at least 2 characters).";
  }

  const cleanPhone = values.phone.replace(/\s+/g, "");
  if (!/^(\+234|0)[789][01]\d{8}$/.test(cleanPhone)) {
    errors.phone = "Enter a valid Nigerian phone number (e.g., 08031234567).";
  }

  const emailTrimmed = values.email.trim();
  if (emailTrimmed !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    errors.email = "Enter a valid email address or leave this field blank.";
  }

  const budgetNumber = Number(values.budgetNaira);
  if (
    values.budgetNaira.trim() === "" ||
    !Number.isFinite(budgetNumber) ||
    !Number.isInteger(budgetNumber) ||
    budgetNumber < 1000
  ) {
    errors.budgetNaira = "Enter a whole Naira estimate of at least ₦1,000.";
  }

  if (values.description.trim().length < 10) {
    errors.description = "Describe the issue or project (at least 10 characters).";
  }

  if (!values.agreeToContact) {
    errors.agreeToContact = "Confirm that AlmaSoft may contact the client.";
  }

  return errors;
}

export function AlmaSoftServiceRequestForm() {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<TouchedFields>({});
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [submittedRequests, setSubmittedRequests] = useState<SubmittedRequest[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("");

  // Derived validation errors on every render
  const errors = validateForm(values);
  const isFormValid = Object.keys(errors).length === 0;

  function shouldShowError(field: FieldName): boolean {
    return Boolean((touched[field] || hasSubmitted) && errors[field]);
  }

  function inputClass(field: FieldName): string {
    const base =
      "w-full rounded-lg border px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2";
    return shouldShowError(field)
      ? `${base} border-rose-500 focus:ring-rose-500`
      : `${base} border-slate-300 focus:ring-blue-600`;
  }

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value, type } = e.target;
    const nextValue =
      type === "checkbox" ? (e.target as HTMLInputElement).checked : value;

    setValues((prev) => ({
      ...prev,
      [name]: nextValue
    }));
    setStatusMessage("");
  }

  function handleBlur(
    e: FocusEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const fieldName = e.target.name as FieldName;
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setHasSubmitted(true);

    if (!isFormValid) {
      setStatusMessage("Please fix the highlighted fields before submitting.");
      return;
    }

    const newRequest: SubmittedRequest = {
      id: `req_${Date.now()}`,
      clientName: values.clientName.trim(),
      phone: values.phone.replace(/\s+/g, ""),
      email: values.email.trim(),
      serviceType: values.serviceType,
      budgetNaira: Number(values.budgetNaira),
      description: values.description.trim()
    };

    setSubmittedRequests((prev) => [newRequest, ...prev]);
    setValues(INITIAL_VALUES);
    setTouched({});
    setHasSubmitted(false);
    setStatusMessage(`Request logged for ${newRequest.clientName}.`);
  }

  function handleReset() {
    setValues(INITIAL_VALUES);
    setTouched({});
    setHasSubmitted(false);
    setStatusMessage("");
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            AlmaSoft Service Request Form
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Multi-field controlled form with live blur/submit validation feedback.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
        >
          {statusMessage && (
            <div
              role="status"
              className={`rounded-xl border px-4 py-3 text-xs font-semibold ${
                hasSubmitted && !isFormValid
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {statusMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Client Name */}
            <div>
              <label htmlFor="clientName" className="block text-xs font-semibold text-slate-700 mb-1">
                Client Name *
              </label>
              <input
                id="clientName"
                name="clientName"
                type="text"
                value={values.clientName}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g., Musa Abdullahi"
                aria-invalid={shouldShowError("clientName")}
                aria-describedby={shouldShowError("clientName") ? "clientName-err" : undefined}
                className={inputClass("clientName")}
              />
              {shouldShowError("clientName") && (
                <p id="clientName-err" className="mt-1 text-xs text-rose-600">
                  {errors.clientName}
                </p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-xs font-semibold text-slate-700 mb-1">
                Phone Number *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={values.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="08031234567"
                aria-invalid={shouldShowError("phone")}
                aria-describedby={shouldShowError("phone") ? "phone-err" : undefined}
                className={inputClass("phone")}
              />
              {shouldShowError("phone") && (
                <p id="phone-err" className="mt-1 text-xs text-rose-600">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Email (Optional) */}
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-700 mb-1">
                Email (Optional)
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="client@example.com"
                aria-invalid={shouldShowError("email")}
                aria-describedby={shouldShowError("email") ? "email-err" : undefined}
                className={inputClass("email")}
              />
              {shouldShowError("email") && (
                <p id="email-err" className="mt-1 text-xs text-rose-600">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Service Type */}
            <div>
              <label htmlFor="serviceType" className="block text-xs font-semibold text-slate-700 mb-1">
                Service Type *
              </label>
              <select
                id="serviceType"
                name="serviceType"
                value={values.serviceType}
                onChange={handleChange}
                onBlur={handleBlur}
                className={inputClass("serviceType")}
              >
                {SERVICE_TYPES.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            {/* Estimated Budget */}
            <div className="sm:col-span-2">
              <label htmlFor="budgetNaira" className="block text-xs font-semibold text-slate-700 mb-1">
                Estimated Budget (₦) *
              </label>
              <input
                id="budgetNaira"
                name="budgetNaira"
                type="number"
                min={1000}
                step={500}
                value={values.budgetNaira}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="e.g., 25000"
                aria-invalid={shouldShowError("budgetNaira")}
                aria-describedby={shouldShowError("budgetNaira") ? "budget-err" : undefined}
                className={inputClass("budgetNaira")}
              />
              {shouldShowError("budgetNaira") && (
                <p id="budget-err" className="mt-1 text-xs text-rose-600">
                  {errors.budgetNaira}
                </p>
              )}
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label htmlFor="description" className="block text-xs font-semibold text-slate-700 mb-1">
                Job Description *
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                value={values.description}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="Briefly describe the fault, hardware, or project scope..."
                aria-invalid={shouldShowError("description")}
                aria-describedby={shouldShowError("description") ? "desc-err" : undefined}
                className={inputClass("description")}
              />
              {shouldShowError("description") && (
                <p id="desc-err" className="mt-1 text-xs text-rose-600">
                  {errors.description}
                </p>
              )}
            </div>
          </div>

          {/* Consent Checkbox */}
          <div>
            <label className="flex items-start gap-2.5 text-xs text-slate-700 cursor-pointer">
              <input
                name="agreeToContact"
                type="checkbox"
                checked={values.agreeToContact}
                onChange={handleChange}
                onBlur={handleBlur}
                aria-invalid={shouldShowError("agreeToContact")}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600"
              />
              <span>
                I confirm the client agreed to be contacted regarding this AlmaSoft quote. *
              </span>
            </label>
            {shouldShowError("agreeToContact") && (
              <p className="mt-1 text-xs text-rose-600">{errors.agreeToContact}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Reset
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
            >
              Submit Request
            </button>
          </div>
        </form>

        {/* Submitted Requests Preview */}
        {submittedRequests.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
              Logged Requests ({submittedRequests.length})
            </h2>
            <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
              {submittedRequests.map((req) => (
                <li
                  key={req.id}
                  className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {req.clientName} &bull; {req.serviceType}
                    </p>
                    <p className="text-xs text-slate-500">
                      {req.phone}
                      {req.email ? ` • ${req.email}` : ""} &bull; {req.description}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900 shrink-0">
                    {formatNaira(req.budgetNaira)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export default AlmaSoftServiceRequestForm;
