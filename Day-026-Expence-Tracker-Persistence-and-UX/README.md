# AlmaSoft Expense Tracker (v2)

A mobile-first, client-side expense tracker built for **AlmaSoft** (software, device repair, networking, and ICT printing in Nigeria, using Naira `₦`). It uses vanilla ES modules, Tailwind CSS, `localStorage` persistence, defensive validation, and `Map`/`Set`/`Date` analytics without a backend.

## Features
- **CRUD workflows:** Add, edit, and delete Naira (`₦`) expenses using immutable array updates.
- **Multi-facet filtering:** Filter by category (dropdown or clickable category summary cards), month (`YYYY-MM`), and keyword search, with one-click reset.
- **Analytics:** Computes total spend, average, highest entry, per-category totals (`Map`), and unique active categories/months (`Set`).
- **Resilient persistence:** Versioned `localStorage` state (`almasoft_expenses_v2`) with corruption recovery, JSON export, and validated JSON import.
- **Defensive validation:** Field-level and submit-time checks for titles, whole Naira amounts, categories, and calendar dates.

## Project Structure
```text
almasoft-expense-tracker/
├── index.html
├── README.md
└── js/
    ├── storage.js     # Schema validation, seed data, localStorage load/save/clear
    ├── validators.js  # Field validation and calendar date checks
    ├── analytics.js   # Local dates, Naira formatting, filtering, Map/Set summaries
    └── app.js         # DOM rendering, event wiring, import/export, error banners
