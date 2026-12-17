# Vouchly

**Truth-seeking analytics for any spreadsheet.**

Vouchly turns a CSV or Excel file into a dashboard you can defend. It monitors KPIs, diagnoses variance, forecasts the next periods, and names the rows that actually move the number — so a chart is never just a vibe.

**Live:** [vouchly.app](https://vouchly.app)

---

## Why I built it

Most analytics tools stop at a chart. The hard part is what comes after:

- Is this number real?
- Which rows drive it?
- What happens if those rows are wrong?

Vouchly is a full-stack product for that moment. Upload workforce, sales, finance, or operations data. Same path. Per-account persistence on Neon. No warehouse required.

---

## What it does

| Surface | What you get |
| --- | --- |
| **Dashboard** | KPI tiles, 6-month forecast, what-if sliders, and “Ask the data” |
| **Analysis workspace** | Power BI / Tableau-style shelves (columns, values, color, filters) |
| **Upload / editor** | CSV and Excel ingest, column mapping, flagged cells, AI prepare, spreadsheet editor |

### Unique to Vouchly

- **Row-level provenance** — Click a KPI. See source rows vs rows used, flagged values, and the swing rows that move the number the most.
- **Second opinion** — A falsifiable claim on the visual: the story holds, or it reverses if you exclude a few rows.
- **Contradiction watch** — Save a claim. The next upload rechecks it and tells you if last week’s driver is no longer true.
- **Decision brief** — One-page export with what changed, which rows, and claim status (Excel, PowerPoint, PDF).

---

## Stack

| Layer | Choice |
| --- | --- |
| App | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Charts | Recharts |
| Auth | Neon Auth (Better Auth) |
| Database | Neon database (Postgres), `@neondatabase/serverless` |
| AI | Optional xAI Grok panel — answers only from the filtered rows in front of you |
| Files | Papa Parse, SheetJS |
| Export | jsPDF, PptxGenJS, html2canvas |
| Hosting | Vercel |

---

## How data is stored

Each signed-in user has isolated data. Logout does not wipe it.

- `hr_records` — KPI rows (seed HR data on first login)
- `user_datasets` — uploaded CSV / Excel
- `dataset_claims` — saved claims for contradiction watch
- `user_upload_drafts` — unfinished spreadsheet work
- `shared_briefs` — view-only results links (`/r/[token]`)
- `user_qa_threads` — Ask the data chat, per account

Delete is explicit: **Upload → Delete saved data**.

---

## Architecture

```
Browser  →  Next.js routes  →  Neon Auth session
                           →  Neon Postgres (per user_id)
                           →  optional xAI Grok (QA only)
```

- Protected app: `/dashboard`, `/analytics`, `/upload`
- Public home: `/`
- APIs: `/api/dataset`, `/api/records`, `/api/claims`, `/api/qa`, `/api/upload-draft`

---

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Required in `.env.local`:

```
DATABASE_URL=
NEON_AUTH_BASE_URL=
NEON_AUTH_COOKIE_SECRET=
```

Optional:

```
GROK_API_KEY=        # or XAI_API_KEY — enables Ask the data
```

---

## LinkedIn project copy

**Title:** Vouchly — Truth-Seeking Analytics Dashboard

**Description (paste this):**

Built Vouchly, a full-stack analytics product that turns any CSV/Excel file into a defendable dashboard. Operators can monitor KPIs, diagnose variance, and forecast — then click a number to see the exact rows that made it, test whether the story reverses if those rows are wrong, and export a one-page decision brief. Next.js 16, React 19, TypeScript, Neon Postgres + Auth, Vercel. Features include row-level provenance, falsifiable second opinions, contradiction watch across uploads, and per-account persistence.

**Skills:** Next.js, React, TypeScript, PostgreSQL, Neon, Vercel, Data Visualization, Product Engineering, AI Integration

**Project URL:** https://vouchly.app

**Repo:** https://github.com/tharssith/analytics-dashboard
