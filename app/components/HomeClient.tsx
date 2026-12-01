"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Easing, Variants } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  FileText,
  Package,
  Receipt,
  Smartphone,
  Store,
  Users,
  Warehouse,
  Briefcase,
  X,
  Check,
  Zap,
  Sparkles,
  ShieldCheck,
  PlayCircle,
} from "lucide-react";
import Features from "./Features";
import Hero from "./Hero";

const ease: Easing = [0.2, 0, 0, 1];

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

/* ───────────── Content ───────────── */

const SHOWCASE = [
  {
    id: "billing",
    title: "GST billing and sales tracking",
    text: "Create GST and non-GST invoices, e-Invoices, and e-Way bills in seconds while tracking outstanding payments in one place.",
    metric: "15-sec invoice creation",
    icon: Receipt,
  },
  {
    id: "inventory",
    title: "Inventory and stock management",
    text: "Monitor real-time stock levels, batch & expiry dates, and get automatic alerts before fast-moving items run out.",
    metric: "Auto stock deduction",
    icon: Package,
  },
  {
    id: "khata",
    title: "B2B orders and digital khata",
    text: "Keep party-wise ledger history, track pending udhar, and send one-tap payment reminders on WhatsApp.",
    metric: "3x faster due recovery",
    icon: FileText,
  },
  {
    id: "payroll",
    title: "Staff attendance and payroll",
    text: "Record daily check-ins, manage salary advances, and generate monthly payslips alongside your billing.",
    metric: "Zero manual registers",
    icon: Users,
  },
];

const AUDIENCES = [
  {
    icon: Warehouse,
    badge: "B2B & Bulk Trade",
    title: "Wholesalers & distributors",
    text: "Handle bulk credit orders, track pending dispatch, manage party-wise rates, and keep GSTR reports CA-ready.",
    highlights: ["Credit & udhar ledger", "Bulk order dispatch", "Party-wise pricing"],
  },
  {
    icon: Store,
    badge: "Fast Counter Billing",
    title: "Retail shops & kirana",
    text: "Bill quickly at the counter, watch fast-moving SKUs, get low-stock alerts, and match your daily cash drawer.",
    highlights: ["Quick barcode/item search", "Low-stock reorder alerts", "Daily cash summary"],
  },
  {
    icon: Briefcase,
    badge: "Estimates & Retainers",
    title: "Service businesses & agencies",
    text: "Send branded quotations, convert estimates to GST invoices in one tap, and manage team attendance in one app.",
    highlights: ["1-click quote to invoice", "Payment due reminders", "Staff attendance & slips"],
  },
];

const STEPS = [
  {
    step: "01",
    title: "Add your data once",
    text: "Enter or import your products, parties, and GST details a single time.",
  },
  {
    step: "02",
    title: "Create a GST invoice",
    text: "Generate and share a branded bill in seconds. Stock updates automatically.",
  },
  {
    step: "03",
    title: "Track dues and staff",
    text: "Monitor pending party payments, WhatsApp reminders, and daily attendance.",
  },
  {
    step: "04",
    title: "Export CA-ready reports",
    text: "Download clean profit & loss, party ledgers, and GSTR-1/2B/3B summaries.",
  },
];

const OLD_WAY = [
  "Re-typing the same bill across billing books and Excel stock sheets",
  "No clear visibility into daily net profit or overdue customer udhar",
  "Chasing scattered WhatsApp notes and paper receipts at month end",
  "Sending messy, unverified spreadsheets to your CA before GST deadlines",
];

const APTRO_WAY = [
  "Create one GST invoice and stock, ledger, and profit update automatically",
  "Live dashboard showing today’s sales, cashflow, and pending receivables",
  "Automated WhatsApp payment reminders with party-wise statement PDFs",
  "Clean, Tally-style ledger & GST reports ready to share with your CA",
];

const FAQS = [
  {
    q: "What is Aptro?",
    a: "Aptro is an all-in-one GST billing, inventory, digital khata, and staff management app built for Indian small businesses, wholesalers, retailers, and service providers across Android, iOS, and Web.",
  },
  {
    q: "Can I create both GST and non-GST invoices?",
    a: "Yes. You can create GST tax invoices, non-GST bills, estimates/quotations, and delivery challans, share them instantly on WhatsApp or PDF, and track partial or full payments against each bill.",
  },
  {
    q: "Does Aptro automatically update inventory when I bill?",
    a: "Yes. Every sales or purchase invoice automatically adjusts your live item stock, tracks batch/expiry details, and alerts you when items drop below your minimum threshold.",
  },
  {
    q: "Is Aptro useful for wholesalers and B2B distributors?",
    a: "Yes. Wholesalers can manage B2B credit (udhar), view party-wise transaction history, track pending order dispatches, and send instant payment reminders.",
  },
  {
    q: "Can I manage staff attendance and salary calculations?",
    a: "Yes. Aptro includes daily staff attendance logs, shift and leave tracking, salary advance records, and automated monthly salary slip generation.",
  },
  {
    q: "How quickly can I get started with Aptro?",
    a: "Download the Aptro app or open the web dashboard, enter your business name and optional GSTIN, add your first item or party, and generate your first invoice in under 3 minutes.",
  },
];

/* ───────────── Reusable Section Header ───────────── */

function SectionHead({
  eyebrow,
  title,
  text,
  id,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  text?: string;
  id: string;
}) {
  return (
    <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
      {eyebrow && (
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE]/90 px-4 py-1.5 text-[13px] font-medium text-[#1967D2] shadow-2xs">
          {eyebrow}
        </span>
      )}
      <h2
        id={id}
        className="text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#0F172A] sm:text-4xl lg:text-[44px]"
      >
        {title}
      </h2>
      {text && (
        <p className="mx-auto mt-4 max-w-2xl text-[16px] leading-[1.65] text-[#475569] md:text-[17px]">
          {text}
        </p>
      )}
    </div>
  );
}

/* ───────────── Main Page Component ───────────── */

export default function HomeClient() {
  const reduce = useReducedMotion();
  const [showBar, setShowBar] = useState(false);
  const [activeShowcase, setActiveShowcase] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const heroEnd = useRef<HTMLDivElement>(null);

  const reveal = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-40px" },
        transition: { duration: 0.55, ease },
      };

  // Trigger sticky mobile CTA bar once user scrolls past the Hero sentinel
  useEffect(() => {
    const el = heroEnd.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      },
      { threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Structured Data for GEO/GSO & AIO (FAQPage + HowTo)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "How to manage GST billing and inventory with Aptro",
      step: STEPS.map((s, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: s.title,
        text: s.text,
      })),
    },
  ];

  return (
    <main className="relative min-h-screen overflow-x-clip bg-white font-sans text-[#0F172A] selection:bg-[#D3E3FD] selection:text-[#041E49]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <div className="relative z-10 pt-16 lg:pt-[72px]">
        <Hero />

        {/* Invisible sentinel marking end of Hero for sticky mobile bar */}
        <div ref={heroEnd} aria-hidden="true" className="h-px w-full" />

        <div className="flex flex-col gap-y-24 pb-28 md:gap-y-32 md:pb-36">
          {/* 1. Feature Ecosystem Tree */}
          <Features />

          {/* 2. Interactive Product Showcase */}
          <section
            id="demo"
            aria-labelledby="showcase-heading"
            className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8"
          >
            <motion.div {...reveal}>
              <SectionHead
                id="showcase-heading"
                eyebrow="One app for everyday operations"
                title={
                  <>
                    GST billing and{" "}
                    <span className="bg-gradient-to-r from-[#1A73E8] to-[#0D9488] bg-clip-text text-transparent">
                      business management
                    </span>{" "}
                    made simpler
                  </>
                }
                text="Aptro connects invoicing, live inventory, party khata, and staff payroll inside one clean workspace built for Indian SMEs."
              />
            </motion.div>

            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left: Interactive Feature Selector */}
              <motion.div
                variants={stagger}
                initial={reduce ? false : "hidden"}
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className="flex flex-col gap-3.5 lg:col-span-6"
              >
                {SHOWCASE.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = activeShowcase === idx;

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      variants={reduce ? undefined : rise}
                      onClick={() => setActiveShowcase(idx)}
                      aria-pressed={isActive}
                      className={`group flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                        isActive
                          ? "border-[#93C5FD] bg-[#F8FAFC] shadow-[0_10px_28px_-10px_rgba(26,115,232,0.16)]"
                          : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1] hover:bg-[#FAFBFD]"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          isActive
                            ? "bg-[#1A73E8] text-white shadow-xs"
                            : "bg-[#E8F0FE] text-[#1A73E8] group-hover:bg-[#D2E3FC]"
                        }`}
                      >
                        <Icon size={20} aria-hidden="true" />
                      </span>

                      <div className="flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-[17px] font-semibold text-[#0F172A]">
                            {item.title}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              isActive
                                ? "bg-[#E8F0FE] text-[#1967D2]"
                                : "bg-[#F1F5F9] text-[#64748B]"
                            }`}
                          >
                            {item.metric}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[#475569]">
                          {item.text}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}

                <div className="pt-2 pl-1">
                  <Link
                    href="/features"
                    className="group inline-flex items-center gap-2 text-[15px] font-semibold text-[#1A73E8] hover:text-[#1557B0]"
                  >
                    Explore all 9+ business modules
                    <ArrowRight
                      size={17}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </motion.div>

              {/* Right: Elevated Product Frame */}
              <motion.div {...reveal} className="lg:col-span-6">
                <div className="relative overflow-hidden rounded-[28px] border border-[#E2E8F0] bg-gradient-to-br from-[#F8FAFC] via-[#EFF6FF] to-[#F0FDFA] p-4 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.1)] sm:p-6">
                  {/* Browser / App Window Header Bar */}
                  <div className="mb-4 flex items-center justify-between rounded-xl border border-white/80 bg-white/90 px-4 py-2.5 shadow-2xs backdrop-blur-sm">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FCA5A5]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#FCD34D]" />
                      <span className="h-2.5 w-2.5 rounded-full bg-[#86EFAC]" />
                    </div>
                    <span className="text-[12px] font-medium text-[#475569]">
                      {SHOWCASE[activeShowcase].title}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] px-2 py-0.5 text-[11px] font-semibold text-[#137333]">
                      <ShieldCheck size={12} /> Live Sync
                    </span>
                  </div>

                  {/* Image Container */}
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-sm">
                    <Image
                      src="/img/everything.png"
                      alt="Aptro GST billing, inventory, digital khata, and order management interface"
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 hover:scale-[1.02]"
                    />
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* 3. Who It's For */}
          <section
            aria-labelledby="audience-heading"
            className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8"
          >
            <motion.div {...reveal}>
              <SectionHead
                id="audience-heading"
                eyebrow="Built for Indian commerce"
                title="Tailored for wholesalers, retailers & service teams"
                text="Whether you manage counter walk-ins or high-volume B2B credit dispatches, Aptro adapts to your workflow."
              />
            </motion.div>

            <motion.ul
              variants={stagger}
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="m-0 grid list-none gap-6 p-0 md:grid-cols-3"
            >
              {AUDIENCES.map(({ icon: Icon, badge, title, text, highlights }) => (
                <motion.li
                  key={title}
                  variants={reduce ? undefined : rise}
                  className="group flex flex-col rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-2xs transition-all duration-200 hover:-translate-y-1 hover:border-[#93C5FD] hover:shadow-[0_16px_36px_-12px_rgba(15,23,42,0.08)]"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1A73E8] transition-colors group-hover:bg-[#1A73E8] group-hover:text-white">
                      <Icon size={23} aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-[11.5px] font-semibold text-[#475569]">
                      {badge}
                    </span>
                  </div>

                  <h3 className="text-[20px] font-semibold text-[#0F172A]">{title}</h3>
                  <p className="mt-2.5 text-[15px] leading-[1.65] text-[#475569]">{text}</p>

                  <ul className="mt-5 space-y-2 border-t border-[#F1F5F9] pt-4">
                    {highlights.map((h) => (
                      <li
                        key={h}
                        className="flex items-center gap-2 text-[13.5px] font-medium text-[#334155]"
                      >
                        <CheckCircle2 size={15} className="shrink-0 text-[#1E8E3E]" />
                        {h}
                      </li>
                    ))}
                  </ul>

                  <Link
                    href="/solutions"
                    className="group/link mt-6 inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[#1A73E8]"
                  >
                    Explore workflow
                    <ArrowRight
                      size={16}
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover/link:translate-x-1"
                    />
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </section>

          {/* 4. How It Works (4 Connected Steps) */}
          <section
            aria-labelledby="steps-heading"
            className="relative bg-[#FAFBFD] py-20 sm:py-24"
          >
            <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
              <motion.div {...reveal}>
                <SectionHead
                  id="steps-heading"
                  eyebrow="Quick 3-minute setup"
                  title="From setup to CA-ready GST reports in four steps"
                />
              </motion.div>

              <motion.ol
                variants={stagger}
                initial={reduce ? false : "hidden"}
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className="relative m-0 grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-4"
              >
                {/* Desktop Connecting Line */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-12 right-12 top-11 hidden h-[1.5px] bg-gradient-to-r from-[#BFDBFE] via-[#93C5FD] to-[#99F6E4] lg:block"
                />

                {STEPS.map((s) => (
                  <motion.li
                    key={s.title}
                    variants={reduce ? undefined : rise}
                    className="relative rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs transition-all hover:border-[#CBD5E1] hover:shadow-sm"
                  >
                    <div className="relative z-10 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1A73E8] text-[14px] font-bold tracking-wide text-white shadow-[0_6px_16px_-4px_rgba(26,115,232,0.5)]">
                      {s.step}
                    </div>
                    <h3 className="mt-5 text-[17px] font-semibold text-[#0F172A]">
                      {s.title}
                    </h3>
                    <p className="mt-2 text-[14.5px] leading-[1.6] text-[#475569]">
                      {s.text}
                    </p>
                  </motion.li>
                ))}
              </motion.ol>
            </div>
          </section>

          {/* 5. Old Way vs. The Aptro Way */}
          <section
            aria-labelledby="compare-heading"
            className="mx-auto w-full max-w-[1140px] px-4 sm:px-6 lg:px-8"
          >
            <motion.div {...reveal}>
              <SectionHead
                id="compare-heading"
                eyebrow="Why businesses switch"
                title={
                  <>
                    Stop juggling registers, sheets, and{" "}
                    <span className="text-[#1A73E8]">separate apps</span>
                  </>
                }
              />
            </motion.div>

            <motion.div {...reveal} className="grid gap-6 md:grid-cols-2">
              {/* Old Way */}
              <div className="rounded-3xl border border-[#FECACA] bg-[#FEF2F2]/70 p-7 sm:p-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-[19px] font-semibold text-[#991B1B]">
                    Manual &amp; disconnected tools
                  </h3>
                  <span className="rounded-full bg-[#FEE2E2] px-3 py-1 text-[11.5px] font-semibold text-[#B91C1C]">
                    The Old Way
                  </span>
                </div>
                <ul className="mt-6 space-y-4">
                  {OLD_WAY.map((t) => (
                    <li
                      key={t}
                      className="flex items-start gap-3.5 text-[15px] leading-[1.6] text-[#334155]"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
                        <X size={14} strokeWidth={2.5} aria-hidden="true" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Aptro Way */}
              <div className="rounded-3xl border border-[#BBF7D0] bg-gradient-to-br from-[#F0FDF4] to-[#ECFDF5] p-7 shadow-[0_14px_34px_-12px_rgba(22,163,74,0.14)] sm:p-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-[19px] font-semibold text-[#166534]">
                    Connected Aptro workflow
                  </h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#DCFCE7] px-3 py-1 text-[11.5px] font-semibold text-[#15803D]">
                    <Sparkles size={12} /> The Aptro Way
                  </span>
                </div>
                <ul className="mt-6 space-y-4">
                  {APTRO_WAY.map((t) => (
                    <li
                      key={t}
                      className="flex items-start gap-3.5 text-[15px] leading-[1.6] text-[#0F172A]"
                    >
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#16A34A] text-white">
                        <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </section>

          {/* 6. Smooth Animated FAQ Accordion */}
          <section
            aria-labelledby="faq-heading"
            className="mx-auto w-full max-w-[820px] px-4 sm:px-6"
          >
            <motion.div {...reveal}>
              <SectionHead
                id="faq-heading"
                eyebrow="Got questions?"
                title="Frequently asked questions"
                text="Clear answers on GST invoicing, inventory sync, and getting started with Aptro."
              />
            </motion.div>

            <div className="flex flex-col gap-3">
              {FAQS.map((f, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={f.q}
                    className={`overflow-hidden rounded-2xl border transition-colors ${
                      isOpen
                        ? "border-[#93C5FD] bg-[#F8FAFC]/80"
                        : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-[16px] font-semibold text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                    >
                      <span>{f.q}</span>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                          isOpen
                            ? "bg-[#1A73E8] text-white"
                            : "bg-[#F1F5F9] text-[#475569]"
                        }`}
                      >
                        <ChevronDown
                          size={17}
                          aria-hidden="true"
                          className={`transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.24, ease }}
                        >
                          <p className="border-t border-[#E2E8F0]/70 px-6 pb-5 pt-3.5 text-[15px] leading-[1.7] text-[#475569]">
                            {f.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 7. Final Conversion Banner */}
          <section
            aria-labelledby="cta-heading"
            className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8"
          >
            <motion.div
              {...reveal}
              className="relative isolate overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1A73E8] px-6 py-16 text-center text-white shadow-[0_24px_60px_-15px_rgba(26,115,232,0.35)] sm:px-12 md:py-24"
            >
              {/* Subtle Grid Pattern Overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 opacity-15"
                style={{
                  backgroundImage:
                    "radial-gradient(#FFFFFF 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-[#38BDF8]/25 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-20 -z-10 h-80 w-80 rounded-full bg-[#34D399]/20 blur-3xl"
              />

              <span className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[13px] font-medium backdrop-blur-md">
                <Zap size={15} className="text-[#FDE047]" aria-hidden="true" />
                Trusted by 50,000+ Indian Small Businesses
              </span>

              <h2
                id="cta-heading"
                className="mx-auto max-w-3xl text-3xl font-semibold leading-[1.15] tracking-[-0.02em] sm:text-4xl md:text-5xl"
              >
                Spend less time on paperwork. Focus on growing your business.
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-[1.65] text-white/85 md:text-[18px]">
                Simplify GST billing, automate stock tracking, manage B2B credit
                orders, and run staff payroll from one app.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row sm:gap-4">
                <Link
                  href="/download"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-[15px] font-semibold text-[#0F172A] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
                >
                  Download Free App
                  <ArrowRight
                    size={18}
                    aria-hidden="true"
                    className="text-[#1A73E8] transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>

                <Link
                  href="/pricing"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-8 py-4 text-[15px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
                >
                  <PlayCircle size={18} aria-hidden="true" />
                  View Plans &amp; Pricing
                </Link>
              </div>

              <p className="mt-7 text-[13.5px] text-white/75">
                Need a walkthrough for your shop or wholesale team?{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-white underline decoration-white/50 underline-offset-4 hover:decoration-white"
                >
                  Book a free demo
                </Link>
              </p>
            </motion.div>
          </section>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA (Appears cleanly after scrolling past Hero) */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 px-4 pt-3 shadow-[0_-8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-lg transition-transform duration-300 md:hidden ${
          showBar ? "translate-y-0" : "translate-y-full"
        }`}
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
        }}
      >
        <Link
          href="/download"
          className="flex items-center justify-center gap-2 rounded-full bg-[#1A73E8] py-3.5 text-[15px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(26,115,232,0.45)] active:scale-[0.99]"
        >
          Get Free Aptro App <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}