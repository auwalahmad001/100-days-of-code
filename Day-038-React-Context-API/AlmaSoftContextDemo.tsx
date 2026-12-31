import { createContext, useContext, useState, type ReactNode } from "react";

// --- 1. Theme Context ---
type ThemeMode = "light" | "dark";

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>("light");

  function toggleTheme() {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used inside a <ThemeProvider>.");
  }
  return ctx;
}

// --- 2. Auth Context ---
type UserRole = "admin" | "staff";

interface AuthUser {
  name: string;
  email: string;
  role: UserRole;
  branch: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (role: UserRole) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_USERS: Record<UserRole, AuthUser> = {
  admin: {
    name: "Auwal Ahmad",
    email: "auwal@almasoft.ng",
    role: "admin",
    branch: "Sabon Gari HQ"
  },
  staff: {
    name: "Zainab Musa",
    email: "zainab@almasoft.ng",
    role: "staff",
    branch: "Kaduna North Desk"
  }
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);

  function login(role: UserRole) {
    setUser(DEMO_USERS[role]);
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        login,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an <AuthProvider>.");
  }
  return ctx;
}

// --- 3. Consumer Components (Zero Props Passed!) ---
function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();

  const surface =
    theme === "dark"
      ? "bg-slate-900 border-slate-700 text-slate-100"
      : "bg-white border-slate-200 text-slate-900";

  return (
    <header
      className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-4 shadow-sm transition-colors ${surface}`}
    >
      <div>
        <h1 className="text-lg font-bold">AlmaSoft Workspace</h1>
        <p className="text-xs opacity-70">
          Shared Theme &amp; Auth state via React Context
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={toggleTheme}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
            theme === "dark"
              ? "border-slate-600 bg-slate-800 text-amber-300 hover:bg-slate-700"
              : "border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100"
          }`}
        >
          {theme === "dark" ? "Switch to Light" : "Switch to Dark"}
        </button>

        {isAuthenticated && user && (
          <button
            type="button"
            onClick={logout}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
          >
            Sign Out
          </button>
        )}
      </div>
    </header>
  );
}

function SessionPanel() {
  const { theme } = useTheme();
  const { user, isAuthenticated, login } = useAuth();

  const cardClass =
    theme === "dark"
      ? "bg-slate-900 border-slate-700 text-slate-100"
      : "bg-white border-slate-200 text-slate-900";

  if (!isAuthenticated || !user) {
    return (
      <section
        className={`rounded-2xl border p-6 shadow-sm space-y-4 transition-colors ${cardClass}`}
      >
        <div>
          <h2 className="text-base font-bold">Sign in to AlmaSoft Tools</h2>
          <p className="text-xs opacity-70 mt-1">
            Pick a demo role to populate <code>AuthContext</code> across all components.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => login("admin")}
            className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 cursor-pointer"
          >
            Sign in as Admin (Auwal)
          </button>
          <button
            type="button"
            onClick={() => login("staff")}
            className={`rounded-lg border px-4 py-2 text-xs font-semibold cursor-pointer ${
              theme === "dark"
                ? "border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700"
                : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
            }`}
          >
            Sign in as Staff (Zainab)
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`rounded-2xl border p-6 shadow-sm space-y-4 transition-colors ${cardClass}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold">{user.name}</h2>
          <p className="text-xs opacity-70">
            {user.email} &bull; {user.branch}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
            user.role === "admin"
              ? "bg-blue-100 text-blue-800"
              : "bg-emerald-100 text-emerald-800"
          }`}
        >
          {user.role}
        </span>
      </div>

      <AdminOnlyBanner />
    </section>
  );
}

function AdminOnlyBanner() {
  const { user } = useAuth();
  const { theme } = useTheme();

  if (user?.role === "admin") {
    return (
      <div
        className={`rounded-xl border p-4 text-xs ${
          theme === "dark"
            ? "border-blue-500/40 bg-blue-950/60 text-blue-200"
            : "border-blue-200 bg-blue-50 text-blue-900"
        }`}
      >
        <strong>Admin Access Unlocked:</strong> You can export Naira (₦) expense reports,
        manage branch staff roles, and edit pricing tiers.
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border p-4 text-xs ${
        theme === "dark"
          ? "border-slate-700 bg-slate-800 text-slate-300"
          : "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      <strong>Staff View:</strong> You can log expenses and quotes. Switch to the Admin
      demo account to unlock report exports and role settings.
    </div>
  );
}

function WorkspaceShell() {
  const { theme } = useTheme();

  return (
    <div
      className={`min-h-screen px-4 py-6 sm:px-6 transition-colors ${
        theme === "dark" ? "bg-slate-950" : "bg-slate-100"
      }`}
    >
      <div className="mx-auto max-w-3xl space-y-5">
        <Navbar />
        <SessionPanel />
      </div>
    </div>
  );
}

// --- 4. Root Export Wrapping Providers ---
export function AlmaSoftContextDemo() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <WorkspaceShell />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default AlmaSoftContextDemo;
