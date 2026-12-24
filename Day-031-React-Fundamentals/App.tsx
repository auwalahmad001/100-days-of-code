// App.tsx — AlmaSoft Operations Dashboard (Single-File React + TypeScript). Example :

export interface ProfileCardProps {
  name: string;
  role: string;
  company: string;
  location: string;
  certifications: readonly string[];
}

export interface KpiCardProps {
  label: string;
  value: string;
  hint: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  category: string;
  date: string;
  amountNaira: number;
}

export interface ActivityListProps {
  items: readonly ActivityItem[];
}

function formatNaira(amount: number): string {
  return "₦" + Math.round(amount).toLocaleString("en-US");
}

function ProfileCard({
  name,
  role,
  company,
  location,
  certifications
}: ProfileCardProps) {
  return (
    <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-3.5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-base font-bold text-white">
          AA
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900">{name}</h2>
          <p className="text-sm text-slate-600">{role}</p>
        </div>
      </div>

      <dl className="space-y-1.5 text-sm text-slate-700 border-t border-slate-100 pt-3">
        <div className="flex justify-between gap-2">
          <dt className="text-slate-500">Organization</dt>
          <dd className="font-semibold text-right">{company}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-slate-500">Base</dt>
          <dd className="font-semibold text-right">{location}</dd>
        </div>
      </dl>

      <div className="space-y-2 border-t border-slate-100 pt-3">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
          Credentials
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {certifications.map((cert) => (
            <li
              key={cert}
              className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-800"
            >
              {cert}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

function KpiCard({ label, value, hint }: KpiCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-600">{hint}</p>
    </article>
  );
}

function ActivityList({ items }: ActivityListProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
          Recent Expense &amp; Stock Activity
        </h2>
        <span className="text-xs text-slate-500">{items.length} records</span>
      </div>

      <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-slate-900">{item.title}</p>
              <p className="text-xs text-slate-500">
                {item.category} &bull; {item.date}
              </p>
            </div>
            <span className="text-sm font-bold text-slate-900">
              {formatNaira(item.amountNaira)}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

const RECENT_ACTIVITY: readonly ActivityItem[] = [
  { id: "1", title: "Cat6 Cable Roll", category: "Networking", date: "2026-12-10", amountNaira: 18500 },
  { id: "2", title: "256GB SATA SSD", category: "Hardware", date: "2026-12-12", amountNaira: 36000 },
  { id: "3", title: "A4 Paper & Printer Ink", category: "Print & ICT", date: "2026-12-15", amountNaira: 9200 }
];

export function App() {
  const totalSpend = RECENT_ACTIVITY.reduce((sum, item) => sum + item.amountNaira, 0);

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            AlmaSoft Operations Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Component-based React + TypeScript starter pairing profile details with live summary blocks.
          </p>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <ProfileCard
              name="Auwal Ahmad"
              role="Founder & Full-Stack Developer"
              company="ALMASOFT TECHNOLOGIES"
              location="Sabon Gari LGA, Kaduna State"
              certifications={[
                "B.Sc. Computer Science",
                "Career Essentials in Generative AI"
              ]}
            />
          </div>

          <main className="space-y-6 lg:col-span-8">
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <KpiCard
                label="Tracked Spend"
                value={formatNaira(totalSpend)}
                hint="3 recent entries"
              />
              <KpiCard
                label="Active Categories"
                value="3 / 5"
                hint="Networking, Hardware, ICT"
              />
              <KpiCard
                label="Storage Mode"
                value="Local-First"
                hint="Ready for state hooks"
              />
            </section>

            <ActivityList items={RECENT_ACTIVITY} />
          </main>
        </div>
      </div>
    </div>
  );
}

export default App;
