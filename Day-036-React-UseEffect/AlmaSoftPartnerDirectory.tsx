import { useEffect, useState } from "react";

interface PartnerApiRecord {
  id: number;
  name: string;
  email: string;
  company: {
    name: string;
  };
  address: {
    city: string;
  };
}

interface PartnerSummary {
  id: number;
  name: string;
  company: string;
  city: string;
  email: string;
}

type RequestStatus = "loading" | "error" | "success";

interface FetchState {
  status: RequestStatus;
  items: PartnerSummary[];
  errorMessage: string;
}

const PARTNERS_ENDPOINT = "https://jsonplaceholder.typicode.com/users";

export function AlmaSoftPartnerDirectory() {
  const [reloadToken, setReloadToken] = useState<number>(0);
  const [state, setState] = useState<FetchState>({
    status: "loading",
    items: [],
    errorMessage: ""
  });

  useEffect(() => {
    const controller = new AbortController();

    setState((prev) => ({
      status: "loading",
      items: prev.items,
      errorMessage: ""
    }));

    async function loadPartners() {
      try {
        const response = await fetch(PARTNERS_ENDPOINT, {
          signal: controller.signal
        });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}.`);
        }

        const raw = (await response.json()) as unknown;
        if (!Array.isArray(raw)) {
          throw new Error("Unexpected API response format.");
        }

        const normalized: PartnerSummary[] = (raw as PartnerApiRecord[]).map(
          (entry) => ({
            id: entry.id,
            name: entry.name,
            company: entry.company?.name ?? "Independent Supplier",
            city: entry.address?.city ?? "Remote",
            email: entry.email
          })
        );

        setState({
          status: "success",
          items: normalized,
          errorMessage: ""
        });
      } catch (err) {
        // Ignore intentional aborts on unmount or re-fetch
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }

        const message =
          err instanceof Error
            ? err.message
            : "Unable to load AlmaSoft partner directory.";

        setState((prev) => ({
          status: "error",
          items: prev.items,
          errorMessage: message
        }));
      }
    }

    loadPartners();

    // Cleanup runs on unmount or before the next effect execution
    return () => {
      controller.abort();
    };
  }, [reloadToken]);

  function handleRetry() {
    setReloadToken((prev) => prev + 1);
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              AlmaSoft Partner &amp; Supplier Directory
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Fetches remote records with <code>useEffect</code>, loading skeletons, and <code>AbortController</code> cleanup.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            disabled={state.status === "loading"}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:opacity-50 cursor-pointer"
          >
            {state.status === "loading" ? "Syncing..." : "Refresh"}
          </button>
        </header>

        {/* Loading State (initial mount) */}
        {state.status === "loading" && state.items.length === 0 && (
          <div className="space-y-3" aria-live="polite">
            {[1, 2, 3].map((skeleton) => (
              <div
                key={skeleton}
                className="h-16 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
              />
            ))}
          </div>
        )}

        {/* Error State */}
        {state.status === "error" && (
          <div
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 p-4 space-y-2"
          >
            <p className="text-sm font-semibold text-rose-800">
              Could not load partners
            </p>
            <p className="text-xs text-rose-700">{state.errorMessage}</p>
            <button
              type="button"
              onClick={handleRetry}
              className="rounded-lg bg-rose-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-800 cursor-pointer"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Success / Populated List */}
        {state.items.length > 0 && (
          <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
            {state.items.map((partner) => (
              <li
                key={partner.id}
                className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {partner.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {partner.company} &bull; {partner.city}
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-600">
                  {partner.email}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default AlmaSoftPartnerDirectory;
