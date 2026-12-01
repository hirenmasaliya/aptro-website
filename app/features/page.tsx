"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ShieldCheck,
  Smartphone,
  Users,
  ArrowRight,
  CheckCircle2,
  User,
  Building2,
  BarChart3,
  Lock,
  Package,
  Calculator,
  ClipboardList,
  Wallet,
  Receipt,
  CheckSquare,
  Sparkles,
  Zap,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import type { Easing, Variants } from "framer-motion";

const materialEasing: Easing = [0.2, 0, 0, 1];

const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: materialEasing },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.07, delayChildren: 0.05 },
  },
};

const roleContent = {
  business: {
    id: "business",
    tabLabel: "Shop / MSME",
    badge: "For Shop Owners, Wholesalers & Small Businesses",
    title: "Simplify everyday operations from billing to stock.",
    desc: "Create GST invoices, monitor live inventory, track B2B orders, and manage staff records in one connected workspace.",
    spotlight: [
      {
        anchor: "gst-billing",
        tag: "Billing & Tax",
        title: "GST Billing & Invoicing",
        desc: "Generate GST and non-GST tax invoices quickly, keep billing records structured, and share clean invoice documents with customers.",
        icon: Calculator,
        details: [
          "Create GST and non-GST invoices in seconds",
          "Keep itemized tax and party invoice records organized",
          "Share or download invoices effortlessly",
        ],
        image: "/images/gst.png",
        altText: "Aptro GST billing interface displaying invoice details",
        cardClass: "from-[#F0F7FF] to-white border-[#BFDBFE]",
        iconClass: "bg-[#E8F0FE] text-[#1A73E8]",
      },
      {
        anchor: "inventory",
        tag: "Stock Control",
        title: "Inventory & Stock Management",
        desc: "Organize your product catalog, log stock movements accurately, and stay on top of item availability across your business.",
        icon: Package,
        details: [
          "Manage product catalogs and SKU details cleanly",
          "Track inward and outward stock movements",
          "Keep inventory records accurate and easy to audit",
        ],
        image: "/images/stock.png",
        altText: "Aptro inventory management interface showing product stock",
        cardClass: "from-[#F0FDF4] to-white border-[#BBF7D0]",
        iconClass: "bg-[#E6F4EA] text-[#137333]",
      },
      {
        anchor: "payroll",
        tag: "Team Operations",
        title: "Staff Attendance & Payroll",
        desc: "Maintain team profiles, attendance logs, and salary records alongside your daily business workflows.",
        icon: ClipboardList,
        details: [
          "Manage employee profiles and shift information",
          "Maintain daily attendance records without paper registers",
          "Organize salary and payroll records in one place",
        ],
        image: "/images/payroll.png",
        altText: "Aptro staff management interface showing payroll information",
        cardClass: "from-[#F5F3FF] to-white border-[#DDD6FE]",
        iconClass: "bg-[#EDE9FE] text-[#5B21B6]",
      },
      {
        anchor: "b2b-orders",
        tag: "Parties & Orders",
        title: "B2B Orders & Vendor Management",
        desc: "Keep customer and supplier ledgers organized, track order progress, and stay clear on outstanding business balances.",
        icon: Users,
        details: [
          "Organize customer and supplier profiles and ledgers",
          "Track pending payments and party balances",
          "Manage B2B orders cleanly from entry to fulfillment",
        ],
        image: "/images/customer.png",
        altText: "Aptro customer and vendor management interface",
        cardClass: "from-[#FFFBEB] to-white border-[#FDE68A]",
        iconClass: "bg-[#FEF3C7] text-[#B45309]",
      },
    ],
  },
  freelancer: {
    id: "freelancer",
    tabLabel: "Freelancer",
    badge: "For Freelancers, Consultants & Independent Pros",
    title: "Keep client billing, payments, and tasks organized.",
    desc: "Prepare client invoices, track incoming payments, review business activity, and stay on top of daily deliverables.",
    spotlight: [
      {
        anchor: "invoices",
        tag: "Client Billing",
        title: "Invoice & Estimate Management",
        desc: "Prepare clear invoices and estimates for clients and keep every billing document structured for easy reference.",
        icon: Receipt,
        details: [
          "Create and organize client invoices and estimates",
          "Maintain clean billing histories per client",
          "Share invoice documents quickly when work wraps",
        ],
        image: "/images/invoice.png",
        altText: "Aptro invoice interface displaying a customer billing document",
        cardClass: "from-[#F0F7FF] to-white border-[#BFDBFE]",
        iconClass: "bg-[#E8F0FE] text-[#1A73E8]",
      },
      {
        anchor: "payments",
        tag: "Cashflow",
        title: "Income & Payment Tracking",
        desc: "Record received payments, monitor pending client dues, and keep your payment ledger easy to reconcile.",
        icon: Wallet,
        details: [
          "Record client payments and settled invoices",
          "Review pending dues and open balances at a glance",
          "Keep financial records structured year-round",
        ],
        image: "/images/payments.png",
        altText: "Aptro payment management interface showing payment records",
        cardClass: "from-[#F0FDF4] to-white border-[#BBF7D0]",
        iconClass: "bg-[#E6F4EA] text-[#137333]",
      },
      {
        anchor: "overview",
        tag: "Summary",
        title: "Business Overview",
        desc: "View key business activity, client summaries, and important records from a single dashboard.",
        icon: BarChart3,
        details: [
          "Review core business activity and summaries",
          "Keep client details accessible in one place",
          "Spot open items quickly without spreadsheets",
        ],
        image: "/images/dashboard.png",
        altText: "Aptro dashboard displaying business information",
        cardClass: "from-[#F5F3FF] to-white border-[#DDD6FE]",
        iconClass: "bg-[#EDE9FE] text-[#5B21B6]",
      },
      {
        anchor: "tasks",
        tag: "Workflow",
        title: "Task & Notes Organization",
        desc: "Keep project notes, client requirements, and everyday action items organized alongside your billing work.",
        icon: CheckSquare,
        details: [
          "Organize daily tasks and project checklists",
          "Keep important client notes right where you work",
          "Maintain consistent records across engagements",
        ],
        image: "/images/tasks.png",
        altText: "Aptro task interface displaying organized work information",
        cardClass: "from-[#FFFBEB] to-white border-[#FDE68A]",
        iconClass: "bg-[#FEF3C7] text-[#B45309]",
      },
    ],
  },
};

const commonFeatures = [
  {
    title: "Business Data Access",
    badge: "Account Sync",
    icon: Lock,
    desc: "Sign in to access your business information and records securely from your supported account.",
    cardClass: "bg-[#F8FAFC] border-[#E2E8F0]",
  },
  {
    title: "Mobile & Web Access",
    badge: "Cross-Platform",
    icon: Smartphone,
    desc: "Work across supported mobile and web views so your business workflow stays accessible anywhere.",
    cardClass: "bg-[#F0FDFA] border-[#CCFBF1]",
  },
  {
    title: "Business Reporting",
    badge: "Insights",
    icon: BarChart3,
    desc: "Keep sales, stock, and payment summaries structured to review business progress cleanly.",
    cardClass: "bg-[#EFF6FF] border-[#DBEAFE]",
  },
  {
    title: "Customer & Vendor Records",
    badge: "Directory",
    icon: Users,
    desc: "Maintain customer and supplier profiles alongside their associated orders and payment records.",
    cardClass: "bg-[#FFFBEB] border-[#FDE68A]",
  },
  {
    title: "Billing & Tax Tools",
    badge: "GST & Non-GST",
    icon: Calculator,
    desc: "Handle supported GST and non-GST invoicing workflows while keeping invoice logs orderly.",
    cardClass: "bg-[#FAF5FF] border-[#E9D5FF]",
  },
  {
    title: "Business Document Sharing",
    badge: "PDF & Share",
    icon: ShieldCheck,
    desc: "Share supported invoice and billing documents with clients and customers smoothly.",
    cardClass: "bg-[#F0FDF4] border-[#DCFCE7]",
  },
];

export default function FeaturesPage() {
  const [role, setRole] = useState<"business" | "freelancer">("business");
  const shouldReduceMotion = useReducedMotion();
  const activeContent = roleContent[role];

  const reveal = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 20 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: "-40px" },
        transition: { duration: 0.5, ease: materialEasing },
      };

  // Structured data for AI Overviews & Search Engines (GEO / AIO)
  const featurePageSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Aptro Features for Businesses and Freelancers",
    itemListElement: [
      ...roleContent.business.spotlight.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: `${item.title} (Shop / MSME)`,
        description: item.desc,
      })),
      ...roleContent.freelancer.spotlight.map((item, idx) => ({
        "@type": "ListItem",
        position: roleContent.business.spotlight.length + idx + 1,
        name: `${item.title} (Freelancer)`,
        description: item.desc,
      })),
    ],
  };

  return (
    <main className="relative min-h-screen overflow-x-clip bg-white pb-24 pt-24 font-sans text-[#0F172A] selection:bg-[#D3E3FD] selection:text-[#041E49] sm:pb-32 lg:pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(featurePageSchema).replace(/</g, "\\u003c"),
        }}
      />

      {/* Subtle Ambient Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute inset-0 opacity-[0.3]"
          style={{
            backgroundImage: "radial-gradient(#CBD5E1 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute left-1/2 top-16 h-[320px] w-[640px] -translate-x-1/2 rounded-full bg-[#1A73E8]/[0.05] blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* --- PAGE HEADER & ROLE SWITCHER --- */}
        <header className="mx-auto mb-16 flex max-w-3xl flex-col items-center text-center sm:mb-20">
          <motion.div
            {...(shouldReduceMotion
              ? {}
              : {
                  initial: { opacity: 0, y: -8 },
                  animate: { opacity: 1, y: 0 },
                  transition: { duration: 0.4, ease: materialEasing },
                })}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE]/90 px-4 py-1.5 text-[13px] font-medium text-[#1967D2] shadow-2xs"
          >
            <Sparkles size={15} aria-hidden="true" />
            <span>Explore Aptro Capabilities</span>
          </motion.div>

          <motion.h1
            {...reveal}
            className="mb-5 text-4xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#0F172A] sm:text-5xl md:text-[54px]"
          >
            GST billing &amp; workflow tools for{" "}
            <span className="bg-gradient-to-r from-[#1A73E8] to-[#0D9488] bg-clip-text text-transparent">
              modern businesses
            </span>
          </motion.h1>

          <motion.p
            {...reveal}
            className="mb-8 max-w-2xl text-[16px] leading-[1.65] text-[#475569] md:text-[18px]"
          >
            Switch between <strong>Shop / MSME</strong> and{" "}
            <strong>Freelancer</strong> workflows to see how Aptro organizes
            invoices, stock, payments, and daily records.
          </motion.p>

          {/* Animated Segmented Role Switcher */}
          <div
            role="group"
            aria-label="Choose business type"
            className="relative inline-flex max-w-full rounded-full border border-[#E2E8F0] bg-[#F1F5F9] p-1.5 shadow-inner"
          >
            {(["business", "freelancer"] as const).map((tab) => {
              const isSelected = role === tab;
              const content = roleContent[tab];

              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setRole(tab)}
                  aria-pressed={isSelected}
                  className={`relative z-10 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[14px] font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2 sm:px-7 sm:py-3 ${
                    isSelected
                      ? "text-[#0F172A]"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeRolePill"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full bg-white shadow-sm ring-1 ring-[#CBD5E1]/70"
                    />
                  )}
                  {tab === "business" ? (
                    <Building2
                      size={17}
                      aria-hidden="true"
                      className={isSelected ? "text-[#1A73E8]" : ""}
                    />
                  ) : (
                    <User
                      size={17}
                      aria-hidden="true"
                      className={isSelected ? "text-[#1A73E8]" : ""}
                    />
                  )}
                  <span>{content.tabLabel}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* --- SPOTLIGHT FEATURE SHOWCASE --- */}
        <section
          aria-labelledby="spotlight-heading"
          className="mb-24 sm:mb-32"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={role}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? undefined : { opacity: 0, y: -10 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : { duration: 0.3, ease: materialEasing }
              }
              className="flex flex-col gap-10 sm:gap-12"
            >
              {/* Role Section Header + Quick Anchor Pills */}
              <div className="mx-auto max-w-3xl text-center">
                <span className="mb-3 inline-block rounded-full bg-[#F1F5F9] px-3.5 py-1 text-[12px] font-semibold uppercase tracking-wider text-[#334155]">
                  {activeContent.badge}
                </span>

                <h2
                  id="spotlight-heading"
                  className="mb-3.5 text-2xl font-semibold leading-tight tracking-[-0.02em] text-[#0F172A] sm:text-3xl md:text-[38px]"
                >
                  {activeContent.title}
                </h2>

                <p className="text-[15.5px] leading-[1.65] text-[#475569] sm:text-[17px]">
                  {activeContent.desc}
                </p>

                {/* Quick Jump Pills */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
                  {activeContent.spotlight.map((f, idx) => (
                    <a
                      key={f.anchor}
                      href={`#${f.anchor}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#FAFBFD] px-3.5 py-1.5 text-[12.5px] font-medium text-[#334155] transition-colors hover:border-[#93C5FD] hover:bg-[#E8F0FE]/60 hover:text-[#1967D2]"
                    >
                      <span className="text-[11px] font-bold text-[#1A73E8]">
                        0{idx + 1}
                      </span>
                      <span>{f.title}</span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Alternating Feature Spotlight Cards */}
              <ul className="m-0 flex list-none flex-col gap-8 p-0 sm:gap-10">
                {activeContent.spotlight.map((feature, index) => {
                  const Icon = feature.icon;
                  const isEven = index % 2 === 0;

                  return (
                    <motion.li
                      key={`${role}-${feature.title}`}
                      id={feature.anchor}
                      {...reveal}
                      className={`scroll-mt-24 rounded-[28px] border bg-gradient-to-br p-6 shadow-[0_12px_36px_-14px_rgba(15,23,42,0.07)] sm:p-8 lg:p-12 ${feature.cardClass}`}
                    >
                      <div
                        className={`flex flex-col items-center gap-8 lg:gap-14 ${
                          isEven ? "lg:flex-row" : "lg:flex-row-reverse"
                        }`}
                      >
                        {/* Left / Text Column */}
                        <div className="flex w-full flex-1 flex-col items-start text-left">
                          <div className="mb-5 flex items-center gap-3">
                            <div
                              className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-xs ring-1 ring-black/5 ${feature.iconClass}`}
                            >
                              <Icon size={22} aria-hidden="true" />
                            </div>
                            <span className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-[11.5px] font-semibold text-[#475569]">
                              0{index + 1} · {feature.tag}
                            </span>
                          </div>

                          <h3 className="mb-3.5 text-2xl font-semibold leading-tight tracking-[-0.015em] text-[#0F172A] sm:text-3xl">
                            {feature.title}
                          </h3>

                          <p className="mb-6 max-w-xl text-[15px] leading-[1.68] text-[#475569] sm:text-[16px]">
                            {feature.desc}
                          </p>

                          <ul className="m-0 flex w-full list-none flex-col gap-2.5 p-0">
                            {feature.details.map((detail) => (
                              <li
                                key={detail}
                                className="flex w-full max-w-lg items-center gap-3 rounded-xl border border-[#E2E8F0]/90 bg-white/90 px-4 py-3 text-[14px] font-medium text-[#1E293B] shadow-2xs"
                              >
                                <CheckCircle2
                                  size={18}
                                  className="shrink-0 text-[#1E8E3E]"
                                  aria-hidden="true"
                                />
                                <span>{detail}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Right / Device Frame Preview */}
                        <div className="flex w-full flex-1 items-center justify-center py-2">
                          <div className="relative">
                            {/* Subtle Glow Behind Phone */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute -inset-4 -z-10 rounded-[48px] bg-white/70 blur-xl"
                            />

                            <div className="relative aspect-[10/21.5] w-[230px] max-w-full overflow-hidden rounded-[38px] border-[8px] border-[#0F172A] bg-[#0F172A] shadow-[0_24px_50px_-14px_rgba(15,23,42,0.25)] ring-1 ring-white/25 sm:w-[265px] lg:w-[280px]">
                              {/* Top Speaker Pill */}
                              <div
                                aria-hidden="true"
                                className="absolute left-1/2 top-2 z-20 h-3.5 w-16 -translate-x-1/2 rounded-full bg-black"
                              />
                              <Image
                                src={feature.image}
                                alt={feature.altText}
                                fill
                                sizes="(max-width: 640px) 230px, (max-width: 1024px) 265px, 280px"
                                className="object-cover"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </ul>
            </motion.div>
          </AnimatePresence>
        </section>

        {/* --- SHARED CAPABILITIES GRID --- */}
        <section
          aria-labelledby="benefits-heading"
          className="pt-2 sm:pt-4"
        >
          <motion.div
            {...reveal}
            className="mx-auto mb-12 max-w-2xl text-center sm:mb-14"
          >
            <span className="mb-3 inline-block rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-1 text-[12.5px] font-medium text-[#1967D2]">
              Core Foundation
            </span>

            <h2
              id="benefits-heading"
              className="mb-3.5 text-2xl font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-3xl md:text-[38px]"
            >
              Shared capabilities across every plan
            </h2>

            <p className="text-[15.5px] leading-[1.65] text-[#475569] sm:text-[17px]">
              Essential security, reporting, document sharing, and cross-device
              access built into Aptro from day one.
            </p>
          </motion.div>

          <motion.ul
            variants={staggerContainer}
            initial={shouldReduceMotion ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, margin: "-40px" }}
            className="m-0 grid list-none grid-cols-1 gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
          >
            {commonFeatures.map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.li
                  key={feature.title}
                  variants={shouldReduceMotion ? undefined : fadeUpItem}
                  className={`group flex h-full flex-col rounded-3xl border p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-7 ${feature.cardClass}`}
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-[#1A73E8] shadow-xs ring-1 ring-[#E2E8F0] transition-colors group-hover:bg-[#1A73E8] group-hover:text-white">
                      <Icon size={20} aria-hidden="true" />
                    </div>
                    <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#475569] ring-1 ring-[#E2E8F0]">
                      {feature.badge}
                    </span>
                  </div>

                  <h3 className="mb-2 text-[17px] font-semibold text-[#0F172A]">
                    {feature.title}
                  </h3>

                  <p className="text-[14.5px] leading-[1.65] text-[#475569]">
                    {feature.desc}
                  </p>
                </motion.li>
              );
            })}
          </motion.ul>
        </section>

        {/* --- FINAL CONVERSION CTA --- */}
        <section
          aria-labelledby="features-cta-heading"
          className="mt-24 sm:mt-32"
        >
          <motion.div
            {...reveal}
            className="relative isolate overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1A73E8] px-6 py-14 text-center text-white shadow-[0_24px_60px_-15px_rgba(26,115,232,0.3)] sm:px-12 sm:py-16"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-[#38BDF8]/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-72 w-72 rounded-full bg-[#34D399]/15 blur-3xl"
            />

            <span className="mx-auto mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[12.5px] font-medium backdrop-blur-md">
              <Zap size={14} className="text-[#FDE047]" aria-hidden="true" />
              Start billing in minutes
            </span>

            <h2
              id="features-cta-heading"
              className="mx-auto mb-4 max-w-2xl text-2xl font-semibold tracking-[-0.02em] sm:text-3xl md:text-4xl"
            >
              Ready to streamline your business operations?
            </h2>

            <p className="mx-auto mb-8 max-w-xl text-[15.5px] leading-[1.65] text-white/85 sm:text-[17px]">
              Get Aptro to organize GST invoices, stock records, customer orders,
              and daily work in one place.
            </p>

            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/download"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-[15px] font-semibold text-[#0F172A] shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
              >
                <span>Download Free App</span>
                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="text-[#1A73E8] transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/pricing"
                className="inline-flex w-full items-center justify-center rounded-full border border-white/35 bg-white/10 px-7 py-3.5 text-[15px] font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40 sm:w-auto"
              >
                View Pricing
              </Link>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}