"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { Easing, Variants } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BookUser,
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
} from "lucide-react";
import Features from "./Features";
import Hero from "./Hero";

const ease: Easing = [0.2, 0, 0, 1];

const stagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};
const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

/* ───────────── Content ───────────── */

const QUICK_POINTS = [
  { icon: Receipt, label: "GST & non-GST invoicing" },
  { icon: FileText, label: "E-invoice & e-way bill" },
  { icon: Package, label: "Stock & low stock alerts" },
  { icon: Smartphone, label: "Synced across your devices" }, // EDIT: confirm platforms
];

const SHOWCASE = [
  {
    title: "GST billing and sales tracking",
    text: "Create GST and non-GST invoices, track sales, and see outstanding payments in one place.",
  },
  {
    title: "Inventory and stock management",
    text: "Track stock levels, batches and expiry dates, and get alerts before items run out.",
  },
  {
    title: "B2B orders and digital khata",
    text: "Keep party-wise history, track pending udhar, and send payment reminders on WhatsApp.",
  },
  {
    title: "Staff attendance and payroll",
    text: "Record attendance, manage advances, and generate salary slips alongside your billing.",
  },
];

const AUDIENCES = [
  {
    icon: Warehouse,
    title: "Wholesalers & distributors",
    text: "Handle bulk orders on credit, track pending dispatch, and keep GST reports ready.",
  },
  {
    icon: Store,
    title: "Retail shops",
    text: "Bill quickly at the counter, watch fast-moving stock, and match the daily cash drawer.",
  },
  {
    icon: Briefcase,
    title: "Service businesses",
    text: "Send professional quotations, track client payments, and manage staff in one app.",
  },
];

const STEPS = [
  { title: "Add your data once", text: "Enter your products, parties and services one time." },
  { title: "Create a GST invoice", text: "Bill in a few taps. Stock updates automatically." },
  { title: "Track dues and staff", text: "See pending payments and daily attendance." },
  { title: "Review reports", text: "Check profit and loss and GST reports for your CA." },
];

const OLD_WAY = [
  "Typing the same bill into billing and stock sheets",
  "No clear view of daily profit or pending udhar",
  "Sending messy data to your CA at month end",
];
const APTRO_WAY = [
  "Create an invoice and stock updates by itself",
  "One dashboard for sales, dues and profit",
  "GST reports ready to share with your CA",
];

const FAQS = [
  {
    q: "What is Aptro?",
    a: "Aptro is a GST billing, inventory and business management app for Indian small businesses, wholesalers and retailers.",
  },
  {
    q: "Can I create GST and non-GST invoices?",
    a: "Yes. You can create both kinds of invoices, share them with customers, and track payments against each bill.",
  },
  {
    q: "Does Aptro manage inventory?",
    a: "Yes. You can track stock levels, set low stock alerts, and stock updates when you create invoices.",
  },
  {
    q: "Is Aptro useful for wholesalers?",
    a: "Yes. Wholesalers can manage credit (udhar), party-wise history, and payment reminders along with GST billing.",
  },
  {
    q: "Can I manage staff attendance and salary?",
    a: "Yes. Aptro includes attendance tracking, advances and salary slips.",
  },
  {
    q: "How do I get started?",
    a: "Open the download page, install the app, and add your business details. You can start billing in a few minutes.",
  },
];

/* ───────────── Small pieces ───────────── */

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
        <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-4 py-1.5 text-[13px] font-medium text-[#1967D2]">
          {eyebrow}
        </span>
      )}
      <h2
        id={id}
        className="text-3xl font-semibold leading-tight tracking-tight text-[#1F1F1F] sm:text-4xl lg:text-[44px]"
      >
        {title}
      </h2>
      {text && <p className="mt-4 text-base leading-7 text-[#5F6368] md:text-lg">{text}</p>}
    </div>
  );
}

/* ───────────── Page ───────────── */

export default function HomeClient() {
  const reduce = useReducedMotion();
  const [showBar, setShowBar] = useState(false);
  const heroEnd = useRef<HTMLDivElement>(null);

  const reveal = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-40px" },
        transition: { duration: 0.55, ease },
      };

  // Show the mobile CTA bar only after the hero has scrolled away
  useEffect(() => {
    const el = heroEnd.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && e.boundingClientRect.top < 0), {
      threshold: 0,
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#F8F9FA] font-sans text-[#202124] selection:bg-[#D3E3FD] selection:text-[#041E49]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="relative z-10 pt-16">
        {/* Hero (keep the H1 inside this component) */}
        <Hero />
        <div ref={heroEnd} aria-hidden="true" />

        {/* Quick trust strip */}
        <section aria-label="Key capabilities" className="mx-auto w-full max-w-[1280px] px-5 sm:px-6">
          <ul className="grid grid-cols-2 gap-3 rounded-2xl border border-[#DADCE0] bg-white p-4 shadow-sm md:grid-cols-4 md:p-5">
            {QUICK_POINTS.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 rounded-xl px-2 py-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FE] text-[#1A73E8]">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <span className="text-[14px] font-medium leading-snug text-[#3C4043]">{label}</span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-y-20 pb-24 pt-20 md:gap-y-28 md:pb-32 md:pt-28">
          {/* Core features */}
          <Features />

          {/* Product showcase */}
          <section aria-labelledby="showcase-heading" className="mx-auto w-full max-w-[1280px] px-5 sm:px-6">
            <motion.div {...reveal}>
              <SectionHead
                id="showcase-heading"
                eyebrow="One app for everyday business tasks"
                title={
                  <>
                    GST billing and <span className="text-[#1A73E8]">business management</span> made simpler
                  </>
                }
                text="Aptro brings invoicing, inventory, customer orders and staff management together in one app designed for Indian small businesses."
              />
            </motion.div>

            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <motion.div
                {...reveal}
                className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-[#DADCE0] bg-white shadow-[0_12px_40px_rgba(26,115,232,0.10)]"
              >
                <Image
                  src="/img/everything.png"
                  alt="Aptro GST billing, inventory and order management app interface"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </motion.div>

              <motion.ul
                variants={stagger}
                initial={reduce ? false : "hidden"}
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className="m-0 flex list-none flex-col gap-4 p-0"
              >
                {SHOWCASE.map((f) => (
                  <motion.li
                    key={f.title}
                    variants={reduce ? undefined : rise}
                    className="flex gap-4 rounded-2xl border border-transparent bg-white/0 p-4 transition-colors hover:border-[#DADCE0] hover:bg-white"
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#E8F0FE]">
                      <CheckCircle2 size={21} className="text-[#1A73E8]" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold text-[#202124]">{f.title}</h3>
                      <p className="mt-1 text-[15px] leading-7 text-[#5F6368]">{f.text}</p>
                    </div>
                  </motion.li>
                ))}
                <li className="pl-4 pt-2">
                  <Link
                    href="/features"
                    className="group inline-flex items-center gap-2 text-[15px] font-semibold text-[#1A73E8] hover:underline"
                  >
                    See all features
                    <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </li>
              </motion.ul>
            </div>
          </section>

          {/* Who it's for */}
          <section aria-labelledby="audience-heading" className="mx-auto w-full max-w-[1280px] px-5 sm:px-6">
            <motion.div {...reveal}>
              <SectionHead
                id="audience-heading"
                eyebrow="Who Aptro is for"
                title="Built for wholesalers, retailers and service businesses"
                text="Different businesses face different problems. Aptro covers the everyday ones."
              />
            </motion.div>

            <motion.ul
              variants={stagger}
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="m-0 grid list-none gap-5 p-0 md:grid-cols-3"
            >
              {AUDIENCES.map(({ icon: Icon, title, text }) => (
                <motion.li
                  key={title}
                  variants={reduce ? undefined : rise}
                  className="flex flex-col rounded-3xl border border-[#DADCE0] bg-white p-7 transition-shadow hover:shadow-md"
                >
                  <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1A73E8]">
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <h3 className="text-xl font-semibold text-[#1F1F1F]">{title}</h3>
                  <p className="mt-2 flex-1 text-[15px] leading-7 text-[#5F6368]">{text}</p>
                  <Link
                    href="/solutions"
                    className="group mt-5 inline-flex items-center gap-2 text-[15px] font-semibold text-[#1A73E8]"
                  >
                    Learn more
                    <ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </section>

          {/* How it works */}
          <section aria-labelledby="steps-heading" className="mx-auto w-full max-w-[1280px] px-5 sm:px-6">
            <motion.div {...reveal}>
              <SectionHead
                id="steps-heading"
                eyebrow="How it works"
                title="From setup to GST reports in four steps"
              />
            </motion.div>

            <motion.ol
              variants={stagger}
              initial={reduce ? false : "hidden"}
              whileInView="visible"
              viewport={{ once: true, margin: "-40px" }}
              className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4"
            >
              {STEPS.map((s, i) => (
                <motion.li
                  key={s.title}
                  variants={reduce ? undefined : rise}
                  className="rounded-3xl border border-[#DADCE0] bg-white p-6"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1A73E8] text-[15px] font-semibold text-white">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 text-[17px] font-semibold text-[#1F1F1F]">{s.title}</h3>
                  <p className="mt-1 text-[15px] leading-7 text-[#5F6368]">{s.text}</p>
                </motion.li>
              ))}
            </motion.ol>
          </section>

          {/* Old way vs Aptro way */}
          <section aria-labelledby="compare-heading" className="mx-auto w-full max-w-[1100px] px-5 sm:px-6">
            <motion.div {...reveal}>
              <SectionHead
                id="compare-heading"
                title={
                  <>
                    Stop juggling notebooks, sheets and <span className="text-[#1A73E8]">separate apps</span>
                  </>
                }
              />
            </motion.div>

            <motion.div {...reveal} className="grid gap-5 md:grid-cols-2">
              <div className="rounded-3xl border border-[#FAD2CF] bg-[#FEF7F6] p-7">
                <h3 className="text-lg font-semibold text-[#B3261E]">The old way</h3>
                <ul className="mt-5 space-y-3">
                  {OLD_WAY.map((t) => (
                    <li key={t} className="flex items-start gap-3 text-[15px] leading-6 text-[#3C4043]">
                      <X size={18} className="mt-0.5 shrink-0 text-[#D93025]" aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border border-[#CEEAD6] bg-[#F3FAF5] p-7">
                <h3 className="text-lg font-semibold text-[#137333]">The Aptro way</h3>
                <ul className="mt-5 space-y-3">
                  {APTRO_WAY.map((t) => (
                    <li key={t} className="flex items-start gap-3 text-[15px] leading-6 text-[#3C4043]">
                      <Check size={18} className="mt-0.5 shrink-0 text-[#188038]" aria-hidden="true" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </section>

          {/* FAQ */}
          <section aria-labelledby="faq-heading" className="mx-auto w-full max-w-[760px] px-5 sm:px-6">
            <motion.div {...reveal}>
              <SectionHead id="faq-heading" title="Frequently asked questions" />
            </motion.div>

            <div className="divide-y divide-[#DADCE0] overflow-hidden rounded-3xl border border-[#DADCE0] bg-white">
              {FAQS.map((f) => (
                <details key={f.q} className="group px-6 py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-medium text-[#1F1F1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <ChevronDown
                      size={20}
                      aria-hidden="true"
                      className="shrink-0 text-[#5F6368] transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <p className="mt-3 text-[15px] leading-7 text-[#5F6368]">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          {/* Final CTA */}
          <section aria-labelledby="cta-heading" className="mx-auto w-full max-w-[1280px] px-4 sm:px-6">
            <motion.div
              {...reveal}
              className="relative isolate overflow-hidden rounded-[28px] bg-[#1A73E8] px-6 py-16 text-center text-white sm:rounded-[32px] sm:px-12 md:py-24"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-white/10 blur-2xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-72 w-72 rounded-full bg-white/10 blur-2xl"
              />

              <span className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-[13px] font-medium">
                <Zap size={16} aria-hidden="true" />
                Built for Indian small businesses
              </span>

              <h2
                id="cta-heading"
                className="mx-auto max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl md:text-5xl"
              >
                Spend less time on paperwork. Focus on growing your business.
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/85 md:text-lg">
                Simplify GST billing, manage stock, organise orders and keep your business information in one place with Aptro.
              </p>

              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
                <Link
                  href="/download"
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-8 py-4 text-[15px] font-semibold text-[#1A73E8] transition-colors hover:bg-[#F1F3F4] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
                >
                  Get Aptro
                  <ArrowRight size={18} aria-hidden="true" className="transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/pricing"
                  className="inline-flex w-full items-center justify-center rounded-full border border-white/50 px-8 py-4 text-[15px] font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
                >
                  View pricing
                </Link>
              </div>

              <p className="mt-6 text-[13px] text-white/75">
                Questions?{" "}
                <Link href="/contact" className="font-medium underline underline-offset-2">
                  Talk to our team
                </Link>
              </p>
            </motion.div>
          </section>
        </div>
      </div>

      {/* Mobile sticky CTA, appears after the hero */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#DADCE0] bg-white/95 px-4 pt-3 backdrop-blur transition-transform duration-200 md:hidden ${
          showBar ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)" }}
      >
        <Link
          href="/download"
          className="flex items-center justify-center gap-2 rounded-full bg-[#1A73E8] py-3 text-[15px] font-semibold text-white"
        >
          Get Aptro <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}