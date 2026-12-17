import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { HomeCursorField } from "@/components/home/HomeCursorField";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { BRAND_HOST, BRAND_NAME } from "@/lib/brand";

const USES = [
  {
    label: "01",
    title: "Monitor",
    body: "KPIs update from the file you uploaded. Headcount, sales, cost, or any numeric field — same surface.",
  },
  {
    label: "02",
    title: "Diagnose",
    body: "Off-track tiles open a variance read and a department or category breakdown. No extra model to configure.",
  },
  {
    label: "03",
    title: "Forecast",
    body: "A six-month trend with a widening band, plus what-if sliders when the dataset supports them.",
  },
  {
    label: "04",
    title: "Prove",
    body: "Every headline can name the rows that made it — and what the number becomes if those rows are wrong.",
  },
];

const STEPS = [
  { step: "01", title: "Upload", body: "CSV or Excel. Vouchly reads headers, types the file, and maps columns." },
  { step: "02", title: "Clean", body: "Invalid dates and values stay visible. AI can fix them, or you edit the sheet." },
  { step: "03", title: "Read", body: "Dashboard tiles, a forecast, and an analysis workspace with shelves and visuals." },
  { step: "04", title: "Decide", body: "Ask the data, watch a claim, export a one-page brief with the swing rows attached." },
];

const SURFACES = [
  {
    name: "Dashboard",
    href: "/dashboard",
    detail: "Tiles, forecast, Ask the data. Click a number to open provenance.",
  },
  {
    name: "Analysis workspace",
    href: "/analytics",
    detail: "Columns, values, color, and filters — then a second opinion on the visual.",
  },
  {
    name: "Upload / editor",
    href: "/upload",
    detail: "Source-row counts, flagged cells, AI prepare, and a spreadsheet that does not drop rows.",
  },
];

export function HomeLanding() {
  return (
    <div className="min-h-full bg-background text-foreground">
      <HomeCursorField />

      <div className="relative">
        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Logo />
          <nav className="flex items-center gap-3 text-[13px] text-muted sm:gap-6">
            <a href="#use" className="hidden hover:text-foreground sm:inline">
              Use
            </a>
            <a href="#method" className="hidden hover:text-foreground sm:inline">
              Method
            </a>
            <a href="#product" className="hidden hover:text-foreground sm:inline">
              Product
            </a>
            <ThemeToggle />
            <Link href="/login" className="hidden hover:text-foreground sm:inline">
              Sign in
            </Link>
            <Link href="/login" className="btn-press btn-primary min-h-11 px-3.5 text-[13px]">
              Open Vouchly
            </Link>
          </nav>
        </header>

        <section className="mx-auto max-w-6xl px-6 pb-20 pt-10 sm:pb-28 sm:pt-16">
          <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
            Vouchly · Operator analytics
          </p>
          <h1
            className="mt-5 max-w-3xl text-4xl font-semibold tracking-tight text-foreground sm:text-6xl sm:leading-[1.05]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            See the number.
            <span className="block text-muted">Then see the rows that made it.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg">
            Vouchly is a workspace for any business spreadsheet. It monitors KPIs, diagnoses
            variance, forecasts the next periods — and will tell you when the story is fragile.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <Link href="/login" className="btn-press btn-primary min-h-11 px-5 text-sm">
              Create an account
            </Link>
            <Link href="/login" className="btn-press btn-secondary min-h-11 px-5 text-sm">
              Sign in
            </Link>
            <span className="text-xs text-muted">CSV / Excel · Neon database · no warehouse required</span>
          </div>
        </section>

        <section id="use" className="cv-auto border-t border-border">
          <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
                Main use
              </p>
              <h2
                className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Turn a file into a decision you can defend.
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted">
                Most tools stop at a chart. Vouchly is for the moment after: is this real, which
                rows drive it, and what happens if those rows are wrong? Upload workforce, sales,
                finance, or operations data. Same product path.
              </p>
            </div>
            <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2">
              {USES.map((item) => (
                <article key={item.title} className="bg-surface p-5">
                  <p className="text-[11px] text-muted">{item.label}</p>
                  <h3 className="mt-2 text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="method" className="cv-auto border-t border-border">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
              What is unique
            </p>
            <h2
              className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Truth-seeking analytics, not another chart builder.
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {[
                {
                  title: "Provenance",
                  body: "Click a KPI. See source rows vs rows used, flagged values that were kept, and the swing rows that move the number the most.",
                },
                {
                  title: "Second opinion",
                  body: "A falsifiable claim on the visual: the story holds, or it reverses if you exclude three rows. No vibe. Row identity.",
                },
                {
                  title: "Contradiction watch",
                  body: "Save a claim. The next upload rechecks it and tells you if last week’s driver is no longer true.",
                },
                {
                  title: "Decision brief",
                  body: "One-page export: what changed, which rows, claim status, what to do. Excel, PowerPoint, and PDF stay available.",
                },
              ].map((item) => (
                <article key={item.title} className="card-hover rounded-2xl border border-border bg-surface p-6">
                  <h3 className="text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="cv-auto border-t border-border">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">Path</p>
            <h2
              className="mt-3 text-2xl font-semibold tracking-tight text-foreground"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Four steps. File in, brief out.
            </h2>
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((item) => (
                <li key={item.step} className="border-t border-border pt-4">
                  <p className="text-[11px] text-muted">{item.step}</p>
                  <h3 className="mt-2 text-sm font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted">{item.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="product" className="cv-auto border-t border-border">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted">
              Inside the product
            </p>
            <div className="mt-8 divide-y divide-border border-y border-border">
              {SURFACES.map((item) => (
                <div key={item.name} className="grid gap-2 py-5 sm:grid-cols-[200px_1fr_auto] sm:items-center">
                  <p className="text-sm font-semibold text-foreground">{item.name}</p>
                  <p className="text-sm leading-6 text-muted">{item.detail}</p>
                  <Link href="/login" className="text-[13px] text-accent hover:underline">
                    Sign in to open →
                  </Link>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-2xl text-sm leading-6 text-muted">
              Built for operators and analysts who cannot take a dashboard on faith. Stack:
              Next.js, a Neon database, and an optional Grok panel that answers only from the
              filtered rows in front of you.
            </p>
          </div>
        </section>

        <section className="cv-auto border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 py-16 sm:flex-row sm:items-center">
            <div>
              <h2
                className="text-2xl font-semibold tracking-tight text-foreground"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Load a file. Challenge the chart.
              </h2>
              <p className="mt-2 text-sm text-muted">
                Create an account, then upload CSV or Excel. Seed HR data is there if you want a walkthrough first.
              </p>
            </div>
            <Link href="/login" className="btn-press btn-primary min-h-11 shrink-0 px-5 text-sm">
              Start with Vouchly
            </Link>
          </div>
        </section>

        <footer className="border-t border-border">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-6 text-[12px] text-muted">
            <p>{BRAND_NAME} · monitor, diagnose, forecast, prove</p>
            <p>{BRAND_HOST}</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
