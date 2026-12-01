"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  CloudUpload,
  FileText,
  Globe2,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
  Wallet,
} from "lucide-react";

/* ───────────── Types ───────────── */

type Region = "IN" | "US";
type Role = "business" | "freelancers";

interface PriceDetails {
  monthly?: number;
  yearly?: number;
  textMonthly?: string;
  textYearly?: string;
}

interface Plan {
  id: string;
  name: string;
  type: Role;
  isPopular: boolean;
  isActive?: boolean;
  features: string[];
  prices?: Partial<Record<Region, PriceDetails>>;
  specialOffer?: string;
}

/* ───────────── Feature parsing ───────────── */

const LABEL_FIXES: Record<string, string> = {
  "Report Genarate": "Report generation",
};

const humanize = (key: string) =>
  LABEL_FIXES[key] ??
  key.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (c) => c.toUpperCase());

function limitLabel(key: string, value: number | string): string {
  const n = String(value);
  switch (key) {
    case "customers":
      return `Up to ${n} customers`;
    case "ordersPerDay":
      return `Up to ${n} orders per day`;
    case "products":
      return `Up to ${n} products`;
    case "vendors":
      return `Up to ${n} vendors`;
    case "users":
      return `${n} user${Number(value) === 1 ? "" : "s"}`;
    default:
      return `${humanize(key)}: ${n}`;
  }
}

function parseFeatures(plan: any): string[] {
  const f = plan.features;
  let out: string[] = [];

  if (Array.isArray(f)) out = f.map(String);
  else if (typeof f === "string") {
    try {
      out = JSON.parse(f);
    } catch {
      out = [];
    }
  } else if (f && typeof f === "object") {
    for (const [key, value] of Object.entries(f)) {
      if (value === true) out.push(humanize(key));
      else if (typeof value === "number") out.push(limitLabel(key, value));
      else if (typeof value === "string" && value.trim() !== "") {
        out.push(limitLabel(key, value.trim()));
      }
    }
  }

  const u = plan.usageLimits;
  if (u?.users && !f?.users) out.push(limitLabel("users", u.users));
  if (u?.orders && !f?.ordersPerDay) out.push(`Up to ${u.orders} orders`);

  return out;
}

/* ───────────── Pricing helpers ───────────── */

const money = (n: number, region: Region) =>
  new Intl.NumberFormat(region === "IN" ? "en-IN" : "en-US", {
    style: "currency",
    currency: region === "IN" ? "INR" : "USD",
    maximumFractionDigits: 0,
  }).format(n);

type Pricing =
  | { kind: "custom" }
  | { kind: "free" }
  | { kind: "paid"; main: string; unit: string; note?: string; saving?: string };

function getPricing(
  p: PriceDetails | undefined,
  yearly: boolean,
  region: Region
): Pricing {
  if (!p) return { kind: "custom" };
  const isFree =
    p.monthly === 0 || p.textMonthly === "₹0" || p.textMonthly === "$0";
  if (isFree) return { kind: "free" };

  if (yearly) {
    if (typeof p.yearly === "number") {
      const saved =
        typeof p.monthly === "number" ? p.monthly * 12 - p.yearly : 0;
      return {
        kind: "paid",
        main: money(Math.round(p.yearly / 12), region),
        unit: "/month",
        note: `Billed ${money(p.yearly, region)} per year`,
        saving:
          saved > 0 ? `You save ${money(saved, region)} a year` : undefined,
      };
    }
    return { kind: "paid", main: p.textYearly ?? "Custom", unit: "/year" };
  }
  if (typeof p.monthly === "number") {
    return {
      kind: "paid",
      main: money(p.monthly, region),
      unit: "/month",
      note: "Billed monthly",
    };
  }
  return { kind: "paid", main: p.textMonthly ?? "Custom", unit: "/month" };
}

const sortKey = (p: Plan, r: Region) =>
  p.prices?.[r]?.monthly ?? Number.MAX_SAFE_INTEGER;

/* ───────────── Small UI pieces ───────────── */

function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: React.ReactNode }[];
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap items-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1 shadow-2xs"
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`flex items-center gap-2 rounded-full px-4 py-2 text-[14px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] sm:px-5 sm:py-2.5 sm:text-[15px] ${
              on
                ? "bg-white text-[#0F172A] shadow-xs ring-1 ring-[#CBD5E1]/70"
                : "text-[#475569] hover:text-[#0F172A]"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function PlanCard({
  plan,
  yearly,
  region,
}: {
  plan: Plan;
  yearly: boolean;
  region: Region;
}) {
  const [expanded, setExpanded] = useState(false);
  const pricing = getPricing(plan.prices?.[region], yearly, region);
  const LIMIT = 6;
  const shown = expanded ? plan.features : plan.features.slice(0, LIMIT);
  const hidden = plan.features.length - LIMIT;

  const href =
    pricing.kind === "custom"
      ? "/contact?topic=pricing"
      : `/signup?plan=${encodeURIComponent(plan.id)}&billing=${
          yearly ? "yearly" : "monthly"
        }&region=${region}`;

  const cta =
    pricing.kind === "custom"
      ? "Talk to sales"
      : pricing.kind === "free"
      ? "Start 15-day free trial"
      : `Choose ${plan.name}`;

  return (
    <article
      className={`relative flex flex-col rounded-[28px] bg-white p-7 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:p-8 ${
        plan.isPopular
          ? "border-2 border-[#1A73E8] shadow-[0_14px_34px_-12px_rgba(26,115,232,0.18)]"
          : "border border-[#E2E8F0] shadow-2xs"
      }`}
    >
      {plan.isPopular && (
        <span className="absolute -top-3.5 left-7 inline-flex items-center gap-1 rounded-full bg-[#1A73E8] px-3.5 py-1 text-[12px] font-semibold text-white shadow-xs">
          <Sparkles size={12} aria-hidden="true" />
          Most popular
        </span>
      )}

      <h3 className="text-[22px] font-semibold tracking-tight text-[#0F172A]">
        {plan.name}
      </h3>
      {plan.specialOffer && (
        <p className="mt-2.5 w-fit rounded-full bg-[#FEF2F2] px-3 py-1 text-[12.5px] font-medium text-[#B91C1C] ring-1 ring-[#FECACA]">
          {plan.specialOffer}
        </p>
      )}

      <div className="mt-6 min-h-[112px]" aria-live="polite">
        {pricing.kind === "custom" && (
          <>
            <p className="text-4xl font-semibold tracking-tight text-[#0F172A]">
              Custom
            </p>
            <p className="mt-1 text-[14px] text-[#475569]">
              Tailored for multi-branch or high-volume teams
            </p>
          </>
        )}
        {pricing.kind === "free" && (
          <>
            <p className="text-4xl font-semibold tracking-tight text-[#0F172A]">
              Free
            </p>
            <p className="mt-1 text-[14px] text-[#475569]">
              15-day trial, then pick a paid plan
            </p>
          </>
        )}
        {pricing.kind === "paid" && (
          <>
            <p className="flex items-baseline">
              <span className="text-4xl font-semibold tracking-tight text-[#0F172A] lg:text-5xl">
                {pricing.main}
              </span>
              <span className="ml-1.5 text-[15px] text-[#475569]">
                {pricing.unit}
              </span>
            </p>
            {pricing.note && (
              <p className="mt-1 text-[14px] text-[#475569]">{pricing.note}</p>
            )}
            {pricing.saving && (
              <p className="mt-1 text-[14px] font-semibold text-[#15803D]">
                {pricing.saving}
              </p>
            )}
          </>
        )}
      </div>

      <Link
        href={href}
        className={`mt-2 flex items-center justify-center gap-2 rounded-full py-3.5 text-[15px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2 ${
          plan.isPopular
            ? "bg-[#1A73E8] text-white shadow-[0_6px_16px_-4px_rgba(26,115,232,0.45)] hover:bg-[#1557B0]"
            : "border border-[#CBD5E1] bg-white text-[#0F172A] hover:border-[#1A73E8] hover:bg-[#F8FAFC]"
        }`}
        aria-label={`${cta}, ${plan.name} plan`}
      >
        {cta}
        <ArrowRight size={18} aria-hidden="true" />
      </Link>

      <hr className="my-7 border-[#E2E8F0]" />

      <ul className="m-0 flex-1 list-none space-y-3.5 p-0">
        {shown.map((f) => (
          <li
            key={f}
            className="flex items-start gap-3 text-[14.5px] leading-snug text-[#334155]"
          >
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#E8F0FE] text-[#1A73E8]">
              <Check size={13} strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span>{f}</span>
          </li>
        ))}
      </ul>

      {hidden > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          className="mt-6 flex items-center gap-1 self-start text-[14px] font-semibold text-[#1A73E8] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
        >
          {expanded
            ? "Show fewer features"
            : `Show ${hidden} more features`}
          <ChevronDown
            size={16}
            className={`transition-transform ${expanded ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
      )}
    </article>
  );
}

function CardSkeleton() {
  return (
    <div
      className="h-[560px] animate-pulse rounded-[28px] border border-[#E2E8F0] bg-white p-8"
      aria-hidden="true"
    >
      <div className="h-6 w-32 rounded-full bg-[#F1F5F9]" />
      <div className="mt-8 h-12 w-44 rounded-lg bg-[#F1F5F9]" />
      <div className="mt-10 h-12 w-full rounded-full bg-[#F1F5F9]" />
      <div className="mt-10 space-y-5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="h-4 w-full rounded-full bg-[#F1F5F9]" />
        ))}
      </div>
    </div>
  );
}

/* ───────────── Static content & AIO / GSO facts ───────────── */

const AI_SUMMARY_FACTS = [
  {
    q: "What plans does Aptro offer?",
    a: "Aptro offers plans for Shop / MSME businesses and Solo workers (freelancers) in India (INR) and Global (USD), with monthly and yearly billing options.",
  },
  {
    q: "How do I choose between Shop / MSME and Solo worker?",
    a: "Choose Shop / MSME for GST invoicing, stock and inventory tracking, B2B orders, digital khata, and staff attendance; choose Solo worker for streamlined invoicing and client records.",
  },
  {
    q: "Are setup fees and cloud backup included?",
    a: "Aptro lists no separate setup fees on its plans and includes cloud data sync across Android, iOS, and web.",
  },
];

const HIGHLIGHTS = [
  {
    icon: FileText,
    title: "GST-ready invoices",
    text: "Bill customers in minutes.",
  },
  {
    icon: Smartphone,
    title: "Every device",
    text: "Android, iOS and web on one plan.",
  },
  {
    icon: CloudUpload,
    title: "Cloud backup included",
    text: "Your data is saved automatically.",
  },
  {
    icon: Wallet,
    title: "No setup fees",
    text: "You only pay the plan price.",
  },
];

const STEPS = [
  {
    title: "Pick a plan",
    text: "Choose your category, region and billing cycle above.",
  },
  {
    title: "Start your trial",
    text: "Create your account and add your business details.",
  },
  {
    title: "Run your business",
    text: "Bill, track stock, manage staff and sync your khata.",
  },
];

const FAQ = [
  {
    q: "Which plan is right for my business?",
    a: "Shop / MSME plans suit retailers and wholesalers who need billing, inventory, staff attendance and digital khata in one place. Solo Worker plans suit freelancers who mainly need invoices and simple records.",
  },
  {
    q: "Are there any hidden setup fees?",
    a: "No. There are no setup or installation charges, and cloud backup is included in the plan price.",
  },
  {
    q: "Can I use Aptro on more than one device?",
    a: "Yes. Your subscription covers the Android app, iOS app and the web version at the same time.",
  },
  {
    q: "How much do I save with yearly billing?",
    a: "Yearly billing costs less than paying monthly. The savings for each plan are shown directly on the plan card when yearly billing is selected.",
  },
  {
    q: "Why is pricing different for India and Global?",
    a: "Prices are set per region and shown in local currency (INR or USD). Switch the region selector above to compare pricing in your preferred currency.",
  },
  {
    q: "What if I need something not listed?",
    a: "Talk to our sales team and we will help you find the right setup.",
  },
];

/* ───────────── Page ───────────── */

export default function PricingPage() {
  const [role, setRole] = useState<Role>("business");
  const [yearly, setYearly] = useState(true);
  const [region, setRegion] = useState<Region>("IN");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  useEffect(() => {
    try {
      const saved = localStorage.getItem("aptro-region") as Region | null;
      if (saved === "IN" || saved === "US") return setRegion(saved);
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setRegion(
        tz === "Asia/Kolkata" || tz === "Asia/Calcutta" ? "IN" : "US"
      );
    } catch {}
  }, []);

  const changeRegion = (r: Region) => {
    setRegion(r);
    try {
      localStorage.setItem("aptro-region", r);
    } catch {}
  };

  const load = useCallback(async (signal?: AbortSignal) => {
    setStatus("loading");
    try {
      const res = await fetch("/api/plans", { signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      if (json.success === false) throw new Error("API reported failure");
      const raw: any[] = Array.isArray(json.data)
        ? json.data
        : Object.values(json.data || {});
      setPlans(
        raw
          .filter((p) => p.isActive !== false)
          .map((p) => ({ ...p, features: parseFeatures(p) }))
      );
      setStatus("ready");
    } catch (e: any) {
      if (e?.name !== "AbortError") setStatus("error");
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    load(ctrl.signal);
    return () => ctrl.abort();
  }, [load]);

  const visible = useMemo(
    () =>
      plans
        .filter((p) => p.type === role)
        .sort((a, b) => sortKey(a, region) - sortKey(b, region)),
    [plans, role, region]
  );

  // Structured data for SEO, AIO & GSO built from live plan prices
  const jsonLd = useMemo(() => {
    const prices = plans
      .map((p) => p.prices?.[region]?.monthly)
      .filter((n): n is number => typeof n === "number");

    const offerCatalogItems = visible.map((p, idx) => {
      const pd = p.prices?.[region];
      const amount = yearly
        ? typeof pd?.yearly === "number"
          ? pd.yearly
          : pd?.monthly
        : pd?.monthly;

      return {
        "@type": "Offer",
        position: idx + 1,
        name: `${p.name} (${role === "business" ? "Shop / MSME" : "Solo Worker"}, ${
          yearly ? "Yearly" : "Monthly"
        })`,
        priceCurrency: region === "IN" ? "INR" : "USD",
        ...(typeof amount === "number" && { price: amount }),
        category: role === "business" ? "MSME Billing & Inventory" : "Freelancer Billing",
      };
    });

    return [
      {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "Aptro",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web, Android, iOS",
        description:
          "Billing, inventory, digital khata and payroll software for MSMEs and freelancers, with GST-ready invoices.",
        ...(prices.length > 0 && {
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: region === "IN" ? "INR" : "USD",
            lowPrice: Math.min(...prices),
            highPrice: Math.max(...prices),
            offerCount: prices.length,
          },
        }),
        ...(offerCatalogItems.length > 0 && {
          hasOfferCatalog: {
            "@type": "OfferCatalog",
            name: "Aptro Subscription Plans",
            itemListElement: offerCatalogItems,
          },
        }),
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: [...AI_SUMMARY_FACTS, ...FAQ].map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ];
  }, [plans, visible, region, role, yearly]);

  return (
    <main className="min-h-screen bg-[#FAFBFD] pb-28 pt-24 text-[#0F172A] selection:bg-[#D3E3FD]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <header className="mx-auto mb-10 max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-4 py-1.5 text-[13px] font-medium text-[#1967D2]">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Transparent INR &amp; USD Plans</span>
          </div>
          <h1 className="text-4xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#0F172A] sm:text-5xl md:text-6xl">
            Pricing that grows with your business
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-[17px] leading-relaxed text-[#475569] md:text-[18px]">
            Aptro provides GST billing, inventory, digital khata, and staff
            tools for Indian MSMEs and solo professionals. Pick a plan, start a
            trial, and switch tiers as your operations grow.
          </p>
        </header>

        {/* AIO / GSO Answer-First Fact Block */}
        <section
          aria-label="Pricing summary"
          className="mb-10 rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-2xs sm:p-6"
        >
          <dl className="grid gap-4 md:grid-cols-3">
            {AI_SUMMARY_FACTS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-[#F1F5F9] bg-[#FAFBFD] p-4"
              >
                <dt className="text-[14px] font-semibold text-[#0F172A]">
                  {item.q}
                </dt>
                <dd className="mt-1.5 text-[13.5px] leading-relaxed text-[#475569]">
                  {item.a}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Controls */}
        <nav
          aria-label="Pricing options"
          className="mb-12 flex flex-col items-center gap-3.5 lg:flex-row lg:justify-center"
        >
          <Segmented
            label="Who is this for"
            value={role}
            onChange={setRole}
            options={[
              {
                value: "business",
                label: (
                  <>
                    <Building2 size={18} aria-hidden="true" />
                    Shop / MSME
                  </>
                ),
              },
              {
                value: "freelancers",
                label: (
                  <>
                    <User size={18} aria-hidden="true" />
                    Solo worker
                  </>
                ),
              },
            ]}
          />
          <Segmented
            label="Region"
            value={region}
            onChange={changeRegion}
            options={[
              {
                value: "IN",
                label: (
                  <>
                    <MapPin size={18} aria-hidden="true" />
                    India (₹)
                  </>
                ),
              },
              {
                value: "US",
                label: (
                  <>
                    <Globe2 size={18} aria-hidden="true" />
                    Global ($)
                  </>
                ),
              },
            ]}
          />
          <Segmented
            label="Billing cycle"
            value={yearly ? "yearly" : "monthly"}
            onChange={(v) => setYearly(v === "yearly")}
            options={[
              { value: "monthly", label: "Monthly" },
              {
                value: "yearly",
                label: (
                  <>
                    Yearly
                    <span className="rounded-full bg-[#E6F4EA] px-2 py-0.5 text-[12px] font-semibold text-[#15803D]">
                      Save
                    </span>
                  </>
                ),
              },
            ]}
          />
        </nav>

        {/* Plans */}
        <section aria-labelledby="plans-heading" className="mb-24">
          <h2 id="plans-heading" className="sr-only">
            Plans
          </h2>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(270px,1fr))] items-stretch gap-6">
            {status === "loading" &&
              [0, 1, 2].map((i) => <CardSkeleton key={i} />)}

            {status === "ready" &&
              visible.map((p) => (
                <PlanCard
                  key={p.id}
                  plan={p}
                  yearly={yearly}
                  region={region}
                />
              ))}
          </div>

          {status === "error" && (
            <div
              role="alert"
              className="mx-auto max-w-lg rounded-[24px] border border-[#E2E8F0] bg-white p-10 text-center shadow-2xs"
            >
              <h3 className="text-xl font-semibold text-[#0F172A]">
                We could not load the plans
              </h3>
              <p className="mt-2 text-[15px] text-[#475569]">
                Check your connection and try again.
              </p>
              <button
                type="button"
                onClick={() => load()}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1A73E8] px-6 py-3 text-[15px] font-semibold text-white hover:bg-[#1557B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
              >
                <RefreshCw size={16} aria-hidden="true" />
                Try again
              </button>
            </div>
          )}

          {status === "ready" && visible.length === 0 && (
            <div className="mx-auto max-w-lg rounded-[24px] border border-[#E2E8F0] bg-white p-10 text-center shadow-2xs">
              <h3 className="text-xl font-semibold text-[#0F172A]">
                No plans for this category yet
              </h3>
              <p className="mt-2 text-[15px] text-[#475569]">
                Try the other category, or talk to us about your needs.
              </p>
              <Link
                href="/contact?topic=pricing"
                className="mt-6 inline-block text-[15px] font-semibold text-[#1A73E8] hover:underline"
              >
                Contact sales
              </Link>
            </div>
          )}

          <p className="mt-8 text-center text-[14px] text-[#475569]">
            Prices are in {region === "IN" ? "Indian rupees (INR)" : "US dollars (USD)"}.
            Applicable taxes may be added at checkout.
          </p>
        </section>

        {/* What every plan includes */}
        <section aria-labelledby="included-heading" className="mb-24">
          <h2
            id="included-heading"
            className="mb-10 text-center text-3xl font-semibold tracking-tight text-[#0F172A]"
          >
            Included with every plan
          </h2>
          <ul className="m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {HIGHLIGHTS.map(({ icon: Icon, title, text }) => (
              <li
                key={title}
                className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1A73E8]">
                  <Icon size={22} aria-hidden="true" />
                </div>
                <h3 className="text-[17px] font-semibold text-[#0F172A]">
                  {title}
                </h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#475569]">
                  {text}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* How it works */}
        <section
          aria-labelledby="steps-heading"
          className="mb-24 rounded-[32px] border border-[#E2E8F0] bg-white px-6 py-14 shadow-2xs sm:px-12"
        >
          <h2
            id="steps-heading"
            className="mb-10 text-center text-3xl font-semibold tracking-tight text-[#0F172A]"
          >
            Get started in three steps
          </h2>
          <ol className="m-0 grid list-none gap-8 p-0 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1A73E8] text-[14px] font-semibold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[17px] font-semibold text-[#0F172A]">
                    {s.title}
                  </h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-[#475569]">
                    {s.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* FAQ */}
        <section aria-labelledby="faq-heading" className="mx-auto max-w-3xl">
          <h2
            id="faq-heading"
            className="mb-8 text-center text-3xl font-semibold tracking-tight text-[#0F172A]"
          >
            Questions about pricing
          </h2>
          <div className="divide-y divide-[#E2E8F0] overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-2xs">
            {FAQ.map((f) => (
              <details key={f.q} className="group px-6 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16.5px] font-semibold text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] [&::-webkit-details-marker]:hidden">
                  <span>{f.q}</span>
                  <ChevronDown
                    size={20}
                    className="shrink-0 text-[#475569] transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 max-w-[65ch] text-[15px] leading-relaxed text-[#475569]">
                  {f.a}
                </p>
              </details>
            ))}
          </div>

          <p className="mt-10 text-center text-[15px] text-[#475569]">
            Still unsure which plan fits?{" "}
            <Link
              href="/contact?topic=pricing"
              className="font-semibold text-[#1A73E8] hover:underline"
            >
              Talk to our team
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}