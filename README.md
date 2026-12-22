# ManoPo 🧧

**Count your pamasko bills. Skip the bank panic.**

ManoPo is an offline-first Progressive Web App (PWA) designed for Filipino *ninongs*, *ninangs*, parents, and breadwinners preparing Christmas cash gifts (*ampao*). It turns your recipient list into exact per-envelope peso bill assignments and a bank-ready withdrawal slip. All privately in your browser with zero accounts, zero backend, and instant offline access at the bank counter.

🔗 **Live Demo:** [manopo.vercel.app](https://manopo.vercel.app/)

---

## ✨ Features

- **Step-by-Step Wizard Flow:** Guided 4-step workflow (**Add Recipients → Group Rules → Pack Envelopes → Bank Withdrawal Slip**) with smooth swipe transitions and Back/Next navigation.
- **BSP-Aligned Denominations:** Pre-configured for active Philippine banknotes (`₱1,000`, `₱500`, `₱100`, `₱50`), with optional toggles for `₱200` and `₱20` notes reflecting current BSP circulation.
- **Flexible Bill-Locking Rules:** Lock preferred denominations per group (e.g., *₱100s only for kids*) or override individual recipients. Precedence follows `Recipient Override → Group Lock → Global Active Bills`.
- **Smart Remainder & Conflict Warnings:** Automatically flags indivisible peso amounts (e.g., `₱250` on `₱100`-only) and empty-lock conflicts instead of silently dropping pesos.
- **Bulk Import & Quick Presets:** Paste multiple names and amounts at once (supports messy formats like `Juan 500`, `Maria, ₱300`, `Tito Boy - 1,000`), use quick-amount buttons, or assign default amounts per group.
- **Envelope Packing Checklist:** Track stuffing progress (`X of Y packed`) with interactive checkboxes, filter tabs, and *Load More* pagination for long lists.
- **Target Budget Cap Bar:** Set an optional holiday budget to track remaining headroom or overage in real time.
- **Bank Withdrawal Slip & Exports:**
  - Exact bill counts (`count × ₱denom = subtotal`), total physical pieces, and grand total.
  - One-click **Copy as Text** for Notes or Messenger.
  - Black-on-white **Print Slip** layout (`@media print`) plus a **Download ▾** dropdown for standalone printable **`.html`** slips and **`.json`** backups.
- **Restore JSON Backup:** Save your plan locally and restore it anytime across devices.
- **Capiz & Pasko Theme (Light & Dark):** Original Filipino holiday craft aesthetic featuring *Noche Buena* evergreen (dark) and sunlit *capiz* ivory (light), with `Fredoka`, `DM Sans`, and `JetBrains Mono` (`tabular-nums`).
- **Offline-First & Private:** 100% client-side with automatic `localStorage` persistence and `vite-plugin-pwa` installability.

---

## 🛠️ Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Styling:** Tailwind CSS (CSS Custom Properties + `@media print`)
- **Offline / PWA:** `vite-plugin-pwa` (Workbox precaching)
- **Persistence:** `localStorage` + JSON Export/Import
- **Deployment:** Vercel
