"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Variants } from "framer-motion";
import {
  CheckCircle2,
  Zap,
  ArrowRight,
  Database,
  RefreshCw,
  TrendingUp,
  Boxes,
  Receipt,
  Users,
  Store,
  Truck,
  Briefcase,
  XCircle,
  PieChart,
  FileCheck2,
  ClipboardList,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

const materialEasing = [0.2, 0, 0, 1] as const;

const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: materialEasing },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

interface Persona {
  id: "wholesalers" | "retailers" | "services";
  tabLabel: string;
  badge: string;
  title: string;
  impactMetric: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  accentBg: string;
  accentText: string;
  problemTitle: string;
  problem: string;
  solutions: string[];
}

const PERSONAS: Persona[] = [
  {
    id: "wholesalers",
    tabLabel: "Wholesalers & Distributors",
    badge: "B2B & Bulk Trade",
    title: "B2B Wholesalers & Distributors",
    impactMetric: "3x faster udhar recovery",
    icon: Truck,
    accentBg: "bg-[#E8F0FE]",
    accentText: "text-[#1A73E8]",
    problemTitle: "Credit bottlenecks & month-end GST chaos",
    problem:
      "Managing hundreds of bulk orders on credit (Udhar), chasing manual payment reminders, losing track of pending dispatches, and struggling to reconcile GSTR-1 and GSTR-2B returns at month-end.",
    solutions: [
      "Automated digital khata with party credit limits",
      "1-click B2B GST invoicing, e-Invoice & e-Way bills",
      "Automated WhatsApp payment reminders & ledger PDFs",
    ],
  },
  {
    id: "retailers",
    tabLabel: "Retail Stores & Shops",
    badge: "Counter & Kirana POS",
    title: "Retail Stores & Shops",
    impactMetric: "Zero surprise stockouts",
    icon: Store,
    accentBg: "bg-[#E6F4EA]",
    accentText: "text-[#137333]",
    problemTitle: "Slow counter queues & untracked stock leaks",
    problem:
      "Long billing queues during rush hours, losing track of fast-moving SKUs and batch expiry dates, and realizing an item is out of stock only when a customer asks for it.",
    solutions: [
      "Lightning-fast counter & Bluetooth thermal billing",
      "Real-time low-stock & batch/expiry alerts",
      "Daily cash drawer & UPI settlement summary",
    ],
  },
  {
    id: "services",
    tabLabel: "Service Agencies & Firms",
    badge: "Quotes, Retainers & Team",
    title: "Service Agencies & Firms",
    impactMetric: "Hours saved on payroll & quotes",
    icon: Briefcase,
    accentBg: "bg-[#FEF7E0]",
    accentText: "text-[#B06000]",
    problemTitle: "Paper attendance & messy client estimates",
    problem:
      "Tracking employee attendance on paper registers, manually calculating staff advances at month-end, and sending unformatted document estimates to high-value clients.",
    solutions: [
      "Branded quotation & estimate maker (1-tap to invoice)",
      "Daily staff attendance & leave tracker",
      "Automated salary & payslip calculation",
    ],
  },
];

const ECOSYSTEM_STEPS = [
  {
    step: "01",
    icon: Database,
    title: "Centralize Data Once",
    desc: "Import or enter your products, GSTINs, services, and B2B party list into Aptro a single time.",
  },
  {
    step: "02",
    icon: RefreshCw,
    title: "Automate GST Billing",
    desc: "Generate a GST or non-GST invoice in seconds—stock levels and party ledgers update automatically.",
  },
  {
    step: "03",
    icon: Users,
    title: "Manage Team & Dues",
    desc: "Log daily staff attendance, track salary advances, and send WhatsApp reminders for open dues.",
  },
  {
    step: "04",
    icon: TrendingUp,
    title: "Review & Scale",
    desc: "Check live Profit & Loss reports and export CA-ready GSTR summaries anytime.",
  },
];

const PLATFORM_PILLARS = [
  {
    title: "Inventory Management",
    badge: "Real-Time Stock",
    icon: Boxes,
    iconBg: "bg-[#E6F4EA] text-[#137333]",
    items: [
      "Low-stock push notifications",
      "Multi-warehouse & godown tracking",
      "Batch & expiry date tracking",
    ],
  },
  {
    title: "GST Billing App",
    badge: "15-Sec Invoicing",
    icon: Receipt,
    iconBg: "bg-[#FEF7E0] text-[#B06000]",
    items: [
      "1-click GST & non-GST invoice generator",
      "Customizable branded invoice templates",
      "Bluetooth thermal & A4 printer support",
    ],
  },
  {
    title: "B2B Digital Khata",
    badge: "Party Ledger",
    icon: Users,
    iconBg: "bg-[#FCE8E6] text-[#C5221F]",
    items: [
      "Complete party-wise purchase & payment history",
      "Track pending udhar (credit) balances",
      "Automated WhatsApp payment reminders",
    ],
  },
  {
    title: "Staff & Payroll",
    badge: "Team Ops",
    icon: ClipboardList,
    iconBg: "bg-[#F3E8FD] text-[#7E22CE]",
    items: [
      "Daily attendance & shift tracking",
      "Manage employee advances & deductions",
      "Automated monthly salary slip generation",
    ],
  },
  {
    title: "E-Invoicing & Compliance",
    badge: "GSTR Ready",
    icon: FileCheck2,
    iconBg: "bg-[#E0F2FE] text-[#0369A1]",
    items: [
      "Govt-compliant IRN e-Invoice generation",
      "1-click e-Way bill creation",
      "CA-ready GSTR-1, 2B & 3B exports",
    ],
  },
  {
    title: "Analytics & Reports",
    badge: "Live P&L",
    icon: PieChart,
    iconBg: "bg-[#ECFCCB] text-[#4D7C0F]",
    items: [
      "Live Profit & Loss (P&L) dashboard",
      "Item-wise & party-wise margin reports",
      "Downloadable Excel & Tally-style PDF exports",
    ],
  },
];

export default function DetailedSolutionsPage() {
  const reduce = useReducedMotion();
  const [selectedPersona, setSelectedPersona] = useState<
    "all" | Persona["id"]
  >("all");

  const visiblePersonas =
    selectedPersona === "all"
      ? PERSONAS
      : PERSONAS.filter((p) => p.id === selectedPersona);

  // Structured Data for Search Engines & AI Overviews (SEO / GEO / AIO)
  const solutionsSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "HowTo",
        name: "How Aptro unites GST billing, inventory, and payroll for Indian SMEs",
        step: ECOSYSTEM_STEPS.map((s, idx) => ({
          "@type": "HowToStep",
          position: idx + 1,
          name: s.title,
          text: s.desc,
        })),
      },
      {
        "@type": "ItemList",
        name: "Aptro SME Solutions by Business Type",
        itemListElement: PERSONAS.map((p, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: p.title,
          description: `${p.problem} Solution: ${p.solutions.join(", ")}.`,
        })),
      },
    ],
  };

  return (
    <main className="relative min-h-screen overflow-x-clip bg-white pb-28 pt-24 font-sans text-[#0F172A] selection:bg-[#D3E3FD] selection:text-[#041E49] sm:pb-32 lg:pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(solutionsSchema).replace(/</g, "\\u003c"),
        }}
      />

      {/* Subtle Architectural Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute inset-0 opacity-[0.3]"
          style={{
            backgroundImage: "radial-gradient(#CBD5E1 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute left-1/2 top-16 h-[340px] w-[680px] -translate-x-1/2 rounded-full bg-[#1A73E8]/[0.05] blur-[110px]" />
      </div>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* --- 1. HERO SECTION --- */}
        <motion.header
          initial={reduce ? false : "hidden"}
          animate="visible"
          variants={staggerContainer}
          className="mx-auto mb-20 mt-4 max-w-4xl text-center md:mb-28"
        >
          <motion.div
            variants={fadeInUp}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE]/90 px-4 py-1.5 text-[13px] font-medium text-[#1967D2] shadow-2xs"
          >
            <Zap size={15} aria-hidden="true" className="text-[#1A73E8]" />
            <span>The Unified Operating System for Indian SMEs</span>
          </motion.div>

          <motion.h1
            variants={fadeInUp}
            className="mb-6 text-4xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#0F172A] sm:text-5xl lg:text-[56px]"
          >
            Stop fighting disconnected tools.{" "}
            <span className="bg-gradient-to-r from-[#1A73E8] to-[#0D9488] bg-clip-text text-transparent">
              Start scaling your business.
            </span>
          </motion.h1>

          <motion.p
            variants={fadeInUp}
            className="mx-auto max-w-3xl text-[16px] leading-[1.68] text-[#475569] md:text-[18px]"
          >
            <strong>Aptro</strong> eliminates software fatigue for Indian MSMEs,
            wholesalers, retailers, and service agencies by uniting live
            inventory, GST invoicing, B2B khata tracking, and staff payroll in
            one connected platform.
          </motion.p>

          {/* Interactive Industry Filter Pills */}
          <motion.div
            variants={fadeInUp}
            role="group"
            aria-label="Filter solutions by business type"
            className="mt-9 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1.5"
          >
            {[
              { id: "all", label: "All Industries" },
              { id: "wholesalers", label: "Wholesalers" },
              { id: "retailers", label: "Retail Shops" },
              { id: "services", label: "Service Agencies" },
            ].map((tab) => {
              const active = selectedPersona === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setSelectedPersona(tab.id as "all" | Persona["id"])
                  }
                  aria-pressed={active}
                  className={`relative rounded-full px-4 py-2 text-[13.5px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                    active
                      ? "text-[#0F172A]"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="solutionFilterPill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-white shadow-xs ring-1 ring-[#CBD5E1]/80"
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </motion.div>
        </motion.header>

        {/* --- 2. WHO WE SERVE (PROBLEM -> SOLUTION MATRIX) --- */}
        <section aria-labelledby="audience-heading" className="mb-24 md:mb-32">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="mb-3 inline-block rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-1 text-[12.5px] font-medium text-[#1967D2]">
              Industry Workflows
            </span>
            <h2
              id="audience-heading"
              className="mb-3.5 text-3xl font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-4xl"
            >
              Who is Aptro built for?
            </h2>
            <p className="text-[16px] leading-[1.65] text-[#475569]">
              Every business model hits different operational bottlenecks. See
              how Aptro replaces daily friction with automated workflows.
            </p>
          </div>

          <AnimatePresence mode="popLayout">
            <motion.div
              layout
              className={`grid gap-7 ${
                visiblePersonas.length === 1
                  ? "mx-auto max-w-2xl grid-cols-1"
                  : "md:grid-cols-3"
              }`}
            >
              {visiblePersonas.map((persona) => {
                const Icon = persona.icon;
                return (
                  <motion.article
                    layout
                    key={persona.id}
                    initial={reduce ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.35, ease: materialEasing }}
                    className="flex h-full flex-col rounded-[28px] border border-[#E2E8F0] bg-white p-7 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-[0_18px_40px_-14px_rgba(15,23,42,0.09)]"
                  >
                    {/* Top Icon & Outcome Badge */}
                    <div className="mb-5 flex items-center justify-between gap-2">
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${persona.accentBg} ${persona.accentText}`}
                      >
                        <Icon size={23} aria-hidden="true" />
                      </div>
                      <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-[11.5px] font-semibold text-[#334155]">
                        {persona.badge}
                      </span>
                    </div>

                    <h3 className="text-[20px] font-semibold text-[#0F172A]">
                      {persona.title}
                    </h3>

                    {/* Problem Block */}
                    <div className="mt-5 rounded-2xl border border-[#FECACA]/80 bg-[#FEF2F2]/60 p-4">
                      <div className="mb-1.5 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider text-[#B91C1C]">
                        <AlertTriangle size={13} aria-hidden="true" />
                        <span>The Bottleneck</span>
                      </div>
                      <p className="text-[14px] leading-[1.6] text-[#475569]">
                        {persona.problem}
                      </p>
                    </div>

                    {/* Solution Block */}
                    <div className="mt-4 flex-grow rounded-2xl border border-[#BBF7D0]/80 bg-[#F0FDF4]/60 p-4">
                      <div className="mb-2.5 flex items-center justify-between">
                        <span className="text-[12px] font-bold uppercase tracking-wider text-[#15803D]">
                          Aptro&apos;s Solution
                        </span>
                        <span className="rounded-full bg-[#DCFCE7] px-2 py-0.5 text-[10.5px] font-semibold text-[#166534]">
                          {persona.impactMetric}
                        </span>
                      </div>
                      <ul className="m-0 space-y-2 list-none p-0">
                        {persona.solutions.map((sol) => (
                          <li
                            key={sol}
                            className="flex items-start gap-2 text-[13.5px] font-medium leading-[1.5] text-[#1E293B]"
                          >
                            <CheckCircle2
                              size={16}
                              className="mt-0.5 shrink-0 text-[#16A34A]"
                              aria-hidden="true"
                            />
                            <span>{sol}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.article>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* --- 3. THE DISCONNECTED TRAP (BEFORE VS AFTER) --- */}
        <section aria-labelledby="problem-heading" className="mb-24 md:mb-32">
          <motion.div
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={fadeInUp}
            className="rounded-[32px] border border-[#E2E8F0] bg-[#FAFBFD] p-6 shadow-2xs sm:p-10 md:p-12"
          >
            <div className="mx-auto max-w-4xl">
              <div className="mb-10 text-center">
                <span className="mb-3 inline-block rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1 text-[12px] font-semibold text-[#475569]">
                  Before vs. After Aptro
                </span>
                <h2
                  id="problem-heading"
                  className="mb-3.5 text-3xl font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-4xl"
                >
                  Escape the disconnected business trap
                </h2>
                <p className="mx-auto max-w-2xl text-[16px] leading-[1.65] text-[#475569]">
                  When your billing book, stock Excel sheet, and attendance
                  register don&apos;t talk to each other, margins leak silently.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                {/* The Old Way */}
                <div className="rounded-3xl border border-[#FECACA] bg-white p-7 shadow-2xs">
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626]">
                        <XCircle size={20} aria-hidden="true" />
                      </span>
                      <h3 className="text-[18px] font-semibold text-[#0F172A]">
                        The Old Way
                      </h3>
                    </div>
                    <span className="rounded-full bg-[#FEF2F2] px-2.5 py-1 text-[11px] font-semibold text-[#B91C1C]">
                      Manual Chaos
                    </span>
                  </div>

                  <ul className="m-0 space-y-4 list-none p-0">
                    <li className="text-[14.5px] leading-[1.65] text-[#475569]">
                      <strong className="font-semibold text-[#0F172A]">
                        Double Data Entry:
                      </strong>{" "}
                      Generate a bill, then manually subtract that SKU from a
                      separate inventory spreadsheet.
                    </li>
                    <li className="text-[14.5px] leading-[1.65] text-[#475569]">
                      <strong className="font-semibold text-[#0F172A]">
                        Cashflow Blind Spots:
                      </strong>{" "}
                      Unpaid customer udhar isn&apos;t linked to daily sales,
                      hiding your real net profit.
                    </li>
                    <li className="text-[14.5px] leading-[1.65] text-[#475569]">
                      <strong className="font-semibold text-[#0F172A]">
                        GST Filing Stress:
                      </strong>{" "}
                      Handing unorganized paper bills and messy sheets to your
                      CA every month-end.
                    </li>
                  </ul>
                </div>

                {/* The Aptro Way */}
                <div className="rounded-3xl border border-[#BBF7D0] bg-gradient-to-br from-[#F0FDF4] to-white p-7 shadow-[0_14px_34px_-12px_rgba(22,163,74,0.14)]">
                  <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#16A34A] text-white">
                        <CheckCircle2 size={20} aria-hidden="true" />
                      </span>
                      <h3 className="text-[18px] font-semibold text-[#0F172A]">
                        The Aptro Way
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[11px] font-semibold text-[#15803D]">
                      <Sparkles size={11} /> Real-Time Sync
                    </span>
                  </div>

                  <ul className="m-0 space-y-4 list-none p-0">
                    <li className="text-[14.5px] leading-[1.65] text-[#334155]">
                      <strong className="font-semibold text-[#0F172A]">
                        Zero Duplicate Entry:
                      </strong>{" "}
                      Create an invoice once and inventory stock deducts
                      automatically across mobile &amp; web.
                    </li>
                    <li className="text-[14.5px] leading-[1.65] text-[#334155]">
                      <strong className="font-semibold text-[#0F172A]">
                        Total Live Visibility:
                      </strong>{" "}
                      See today&apos;s revenue, pending party dues, and net
                      profit on one live dashboard.
                    </li>
                    <li className="text-[14.5px] leading-[1.65] text-[#334155]">
                      <strong className="font-semibold text-[#0F172A]">
                        CA-Ready GST Reports:
                      </strong>{" "}
                      Export structured GSTR-1, 2B, and 3B summaries in a single
                      click.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* --- 4. STEP-BY-STEP ECOSYSTEM WORKFLOW --- */}
        <section aria-labelledby="solution-heading" className="mb-24 md:mb-32">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="mb-3 inline-block rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-1 text-[12.5px] font-medium text-[#1967D2]">
              4-Step Automation
            </span>
            <h2
              id="solution-heading"
              className="mb-3.5 text-3xl font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-4xl"
            >
              How the Aptro ecosystem works
            </h2>
            <p className="text-[16px] leading-[1.65] text-[#475569]">
              A connected four-step loop that automates daily operations from
              first setup to tax filing.
            </p>
          </div>

          <motion.ol
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="relative m-0 grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-4"
          >
            {/* Desktop Connecting Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-14 right-14 top-12 hidden h-[1.5px] bg-gradient-to-r from-[#BFDBFE] via-[#93C5FD] to-[#99F6E4] lg:block"
            />

            {ECOSYSTEM_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <motion.li
                  key={item.step}
                  variants={fadeInUp}
                  className="relative flex flex-col items-start rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-2xs transition-all hover:border-[#93C5FD] hover:shadow-md"
                >
                  <div className="relative z-10 mb-6 flex w-full items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1A73E8]">
                      <Icon size={22} aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-[#0F172A] px-3 py-1 text-[12px] font-bold tracking-wider text-white">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mb-2 text-[18px] font-semibold text-[#0F172A]">
                    {item.title}
                  </h3>
                  <p className="text-[14.5px] leading-[1.65] text-[#475569]">
                    {item.desc}
                  </p>
                </motion.li>
              );
            })}
          </motion.ol>
        </section>

        {/* --- 5. EXPANDED PLATFORM SUITE (6 PILLARS) --- */}
        <section aria-labelledby="features-heading" className="mb-24 md:mb-32">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="mb-3 inline-block rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-1 text-[12.5px] font-medium text-[#1967D2]">
              Complete Suite
            </span>
            <h2
              id="features-heading"
              className="mb-3.5 text-3xl font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-4xl"
            >
              Everything you need in one platform
            </h2>
            <p className="text-[16px] leading-[1.65] text-[#475569]">
              Replace five disconnected subscriptions with one tightly
              integrated business suite.
            </p>
          </div>

          <motion.ul
            initial={reduce ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="m-0 grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-3"
          >
            {PLATFORM_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <motion.li
                  key={pillar.title}
                  variants={fadeInUp}
                  className="flex flex-col rounded-[28px] border border-[#E2E8F0] bg-white p-7 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-md"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${pillar.iconBg}`}
                    >
                      <Icon size={22} aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-[11.5px] font-semibold text-[#475569]">
                      {pillar.badge}
                    </span>
                  </div>

                  <h3 className="mb-4 text-[18px] font-semibold text-[#0F172A]">
                    {pillar.title}
                  </h3>

                  <ul className="m-0 mt-auto space-y-2.5 list-none border-t border-[#F1F5F9] p-0 pt-4">
                    {pillar.items.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-[14px] leading-[1.55] text-[#334155]"
                      >
                        <CheckCircle2
                          size={17}
                          className="mt-0.5 shrink-0 text-[#1E8E3E]"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </motion.li>
              );
            })}
          </motion.ul>
        </section>

        {/* --- 6. HIGH-CONTRAST FINAL CTA --- */}
        <motion.section
          aria-labelledby="solutions-cta-heading"
          initial={reduce ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true }}
          variants={fadeInUp}
          className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1A73E8] px-6 py-14 text-center text-white shadow-[0_24px_60px_-15px_rgba(26,115,232,0.32)] sm:px-12 sm:py-16"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-[#38BDF8]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-72 w-72 rounded-full bg-[#34D399]/15 blur-3xl"
          />

          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[13px] font-medium backdrop-blur-md">
            <ShieldCheck size={15} className="text-[#86EFAC]" aria-hidden="true" />
            <span>Syncs seamlessly across Android, iOS &amp; Web Desktop</span>
          </div>

          <h2
            id="solutions-cta-heading"
            className="mx-auto mb-4 max-w-2xl text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
          >
            Ready to unite your business operations?
          </h2>

          <p className="mx-auto mb-9 max-w-2xl text-[16px] leading-[1.65] text-white/85">
            Stop losing hours to duplicate data entry and disconnected tools.
            Start billing, tracking stock, and managing staff profitably with
            Aptro.
          </p>

          <div className="flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-4">
            <Link
              href="/download"
              aria-label="Start your free trial of the Aptro app"
              className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-[15px] font-semibold text-[#0F172A] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
            >
              <span>Start Free Trial</span>
              <ArrowRight
                size={18}
                aria-hidden="true"
                className="text-[#1A73E8] transition-transform duration-200 group-hover:translate-x-1"
              />
            </Link>
            <Link
              href="/contact"
              aria-label="Contact our sales team"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/35 bg-white/10 px-8 py-3.5 text-[15px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
            >
              Talk to Sales
            </Link>
          </div>
        </motion.section>
      </div>
    </main>
  );
}