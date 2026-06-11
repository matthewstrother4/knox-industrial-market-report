# Greater Knoxville Industrial Market Report

A single-page, public market-report website. Live data is pulled from a public
Google Sheet via the gviz CSV endpoint and cached for an hour, so sheet edits
appear on the site within ~60 minutes with **no redeploy**.

Stack: Next.js (App Router) · TypeScript · Tailwind CSS · Recharts · PapaParse.

---

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Until the sheet is wired in (see below) the page
renders with empty tables and `—` placeholders — it never crashes on missing data.

Other scripts: `npm run build` (production build), `npm start` (serve the build),
`npm run typecheck`.

---

## Configure — everything lives in `config.ts`

This is a deliberately **brand-light, portable** build. To rebrand or re-point
the site, edit `config.ts` and nothing else. The three values you must set:

| Value             | What it is                                                                 |
| ----------------- | -------------------------------------------------------------------------- |
| `publicSheetId`   | The **public** (view-only) Google Sheet ID, from its share URL: `https://docs.google.com/spreadsheets/d/`**`<THIS_PART>`**`/edit` |
| `formEndpoint`    | The POST endpoint for the "Request a Valuation" form (e.g. a Formspree / Basin URL) |
| `contacts` / `colors` / `teamName` / `firmName` | Team + firm names, the two broker contacts, and the navy/orange/gray accent palette |

While `publicSheetId` is left as the placeholder `"PUBLIC_ID"`, the app skips the
network entirely and renders empty. Swap in the real ID to go live.

### The Google Sheet

Publish a sheet with these tabs (exact names) and fixed column headers:

- **Overview** — `Metric`, `Value` (key/value pairs; see `M` in `app/page.tsx` for the metric names read)
- **SaleComps** — `Date, Address, City, County, SF, Sale Price, $/SF, DOM`
- **LeaseComps** — `Date, Address, City, County, SF, Lease Rate, Term (mo), Type, DOM`
- **ForSale** — `Address, City, County, SF, Asking Price, $/SF, New Constr?, DOM, Status`
- **ForLease** — `Address, City, County, SF, Asking Rate, Type, New Constr?, DOM, Status`
- **Pipeline** — `Project, Address, City, SF, Status, Est. Delivery, Asking Rent`

The sheet must be shared as **"Anyone with the link → Viewer"** for the CSV
endpoint to work. Edit the **master** sheet only; the public sheet and site
follow automatically.

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel, **New Project → Import** the repo. Framework preset auto-detects
   **Next.js**; no build settings to change.
3. Deploy. There are no required environment variables — all configuration is in
   `config.ts` and ships with the code.

To update branding or the sheet ID after launch, edit `config.ts`, commit, and
push — Vercel rebuilds automatically. Day-to-day data changes need **no deploy**;
just edit the Google Sheet.
