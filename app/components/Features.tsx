"use client";

import React, { useState } from "react";
import {
  ShoppingCart,
  FileText,
  BarChart3,
  Package,
  Users,
  Clock,
  Smartphone,
  FileCheck,
  ShieldCheck,
  ArrowUpRight,
  Layers,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { Easing, Variants } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

const materialEasing: Easing = [0.2, 0, 0, 1];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: materialEasing },
  },
};

interface FeatureItem {
  title: string;
  desc: string;
  badge: string;
  href: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
}

interface TreeBranch {
  id: string;
  category: string;
  subtitle: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
  items: FeatureItem[];
}

const treeData: TreeBranch[] = [
  {
    id: "finance-sales",
    category: "Finance & Sales",
    subtitle: "Billing, compliance & cashflow",
    accentBg: "bg-[#E8F0FE]",
    accentText: "text-[#1967D2]",
    accentBorder: "border-[#D2E3FC]",
    icon: BarChart3,
    items: [
      {
        title: "GST & Non-GST Billing",
        desc: "Generate compliant tax invoices, e-Invoices, and e-Way bills in seconds.",
        badge: "GSTR Ready",
        href: "/features#gst-billing",
        icon: FileText,
      },
      {
        title: "Invoices & Documents",
        desc: "Store, print, and share branded quotations, challans, and bills via WhatsApp or PDF.",
        badge: "Instant Share",
        href: "/features#documents",
        icon: FileCheck,
      },
      {
        title: "Sales & Payment Ledger",
        desc: "Track customer receivables, party balances, partial settlements, and due reminders.",
        badge: "Live Khata",
        href: "/features#ledger",
        icon: BarChart3,
      },
    ],
  },
  {
    id: "core-operations",
    category: "Core Operations",
    subtitle: "Stock, B2B orders & security",
    accentBg: "bg-[#E6F4EA]",
    accentText: "text-[#137333]",
    accentBorder: "border-[#CEEAD6]",
    icon: Package,
    items: [
      {
        title: "Smart Inventory Sync",
        desc: "Monitor real-time SKU quantities, batch/expiry details, and low-stock reorder alerts.",
        badge: "Real-Time",
        href: "/features#inventory",
        icon: Package,
      },
      {
        title: "B2B Order Management",
        desc: "Capture wholesale and dealer orders, convert POs to invoices, and track dispatch status.",
        badge: "B2B Flow",
        href: "/features#b2b-orders",
        icon: ShoppingCart,
      },
      {
        title: "Role & Account Access",
        desc: "Protect sensitive pricing and ledger data with granular staff roles and cloud backup.",
        badge: "Encrypted",
        href: "/features#security",
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: "management",
    category: "Team & Multi-Device",
    subtitle: "Attendance, payroll & sync",
    accentBg: "bg-[#FEF7E0]",
    accentText: "text-[#B06000]",
    accentBorder: "border-[#FEEFC3]",
    icon: Users,
    items: [
      {
        title: "Staff Attendance",
        desc: "Log daily check-ins, shifts, leaves, and overtime cleanly without manual registers.",
        badge: "Shift Logs",
        href: "/features#attendance",
        icon: Clock,
      },
      {
        title: "Automated Payroll Records",
        desc: "Calculate salaries, advances, incentives, and deductions directly from attendance logs.",
        badge: "Auto-Calc",
        href: "/features#payroll",
        icon: Users,
      },
      {
        title: "Mobile & Web Sync",
        desc: "Switch seamlessly between Android, iOS, and desktop web with instant cloud updates.",
        badge: "Cross-Device",
        href: "/features#mobile-web",
        icon: Smartphone,
      },
    ],
  },
];

// Structured ItemList Schema for AIO / GEO Feature Discovery
const featureListSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Aptro Business Management Features",
  itemListElement: treeData.flatMap((branch, bIdx) =>
    branch.items.map((item, iIdx) => ({
      "@type": "ListItem",
      position: bIdx * 3 + iIdx + 1,
      name: item.title,
      description: item.desc,
      url: `https://aptro.in${item.href}`,
    }))
  ),
};

export default function FeaturesTree() {
  const shouldReduceMotion = useReducedMotion();
  const [activeBranchId, setActiveBranchId] = useState<string | null>(null);

  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="relative overflow-hidden bg-gradient-to-b from-white via-[#FAFBFD] to-white py-20 sm:py-28"
    >
      {/* Structured Feature Catalog for AI Overviews & Search Engines */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(featureListSchema) }}
      />

      {/* Subtle Architectural Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage: "radial-gradient(#CBD5E1 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute left-1/2 top-24 h-[340px] w-[680px] -translate-x-1/2 rounded-full bg-[#1A73E8]/[0.05] blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* --- HEADER SECTION --- */}
        <motion.div
          initial={shouldReduceMotion ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          variants={containerVariants}
          className="mx-auto mb-14 max-w-3xl text-center sm:mb-20"
        >
          <motion.div
            variants={shouldReduceMotion ? undefined : fadeUpItem}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE]/90 px-4 py-1.5 text-[13px] font-medium text-[#1967D2] shadow-2xs"
          >
            <Layers size={14} aria-hidden="true" />
            <span>Aptro Feature Ecosystem</span>
          </motion.div>

          <motion.h2
            id="features-heading"
            variants={shouldReduceMotion ? undefined : fadeUpItem}
            className="mb-5 text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#0F172A] sm:text-4xl lg:text-[44px]"
          >
            One connected system for{" "}
            <span className="bg-gradient-to-r from-[#1A73E8] to-[#0D9488] bg-clip-text text-transparent">
              every business workflow
            </span>
          </motion.h2>

          <motion.p
            variants={shouldReduceMotion ? undefined : fadeUpItem}
            className="mx-auto max-w-2xl text-[16px] leading-[1.65] text-[#475569] sm:text-[17px]"
          >
            Stop juggling disconnected spreadsheets and registers. Aptro links
            GST billing, live stock, customer ledgers, and staff payroll inside
            one clean hierarchy.
          </motion.p>
        </motion.div>

        {/* --- HIERARCHICAL TREE DIAGRAM --- */}
        <motion.div
          initial={shouldReduceMotion ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, margin: "-50px" }}
          variants={containerVariants}
          className="relative mx-auto max-w-6xl"
        >
          {/* ROOT NODE */}
          <motion.div
            variants={shouldReduceMotion ? undefined : fadeUpItem}
            className="relative z-10 flex flex-col items-center"
          >
            <div className="group inline-flex items-center gap-3.5 rounded-2xl border border-[#CBD5E1] bg-white px-6 py-3.5 shadow-[0_12px_32px_-8px_rgba(15,23,42,0.08)] ring-4 ring-[#E8F0FE]/60 transition-all duration-200 hover:border-[#1A73E8]/50 sm:px-8 sm:py-4">
              <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#FAFBFD] p-1.5">
                <Image
                  src="/aptro_logo.png"
                  alt="Aptro Platform Logo"
                  width={36}
                  height={36}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="text-left">
                <div className="flex items-center gap-2">
                  <h3 className="text-[18px] font-semibold tracking-tight text-[#0F172A] sm:text-[19px]">
                    Aptro Platform
                  </h3>
                  <span className="rounded-full bg-[#E6F4EA] px-2 py-0.5 text-[11px] font-semibold text-[#137333]">
                    9 Core Modules
                  </span>
                </div>
                <p className="text-[12.5px] text-[#64748B]">
                  Unified cloud sync across mobile, tablet &amp; desktop
                </p>
              </div>
            </div>

            {/* Vertical trunk from Root to Horizontal Bus (Desktop) */}
            <div
              aria-hidden="true"
              className="hidden h-8 w-[1.5px] bg-gradient-to-b from-[#93C5FD] to-[#CBD5E1] lg:block"
            />
          </motion.div>

          {/* BRANCHES CONTAINER */}
          <div className="relative mt-8 flex flex-col gap-10 lg:mt-0 lg:grid lg:grid-cols-3 lg:gap-7">
            {/* Horizontal Bus Line connecting the 3 columns on Desktop */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 hidden h-[1.5px] bg-[#CBD5E1] lg:block"
              style={{ left: "16.666%", right: "16.666%" }}
            />

            {treeData.map((branch) => {
              const BranchIcon = branch.icon;
              const isDimmed =
                activeBranchId !== null && activeBranchId !== branch.id;
              const isHighlighted = activeBranchId === branch.id;

              return (
                <motion.div
                  key={branch.id}
                  variants={shouldReduceMotion ? undefined : fadeUpItem}
                  onMouseEnter={() => setActiveBranchId(branch.id)}
                  onMouseLeave={() => setActiveBranchId(null)}
                  className={`relative flex flex-col items-center transition-opacity duration-200 ${
                    isDimmed ? "lg:opacity-60" : "lg:opacity-100"
                  }`}
                >
                  {/* Stem from Horizontal Bus down to Category Header (Desktop) */}
                  <div
                    aria-hidden="true"
                    className={`hidden h-8 w-[1.5px] transition-colors duration-200 lg:block ${
                      isHighlighted ? "bg-[#1A73E8]" : "bg-[#CBD5E1]"
                    }`}
                  />

                  {/* CATEGORY PILL / HEADER NODE */}
                  <div
                    className={`z-10 flex w-full max-w-[340px] items-center justify-between rounded-2xl border bg-white px-4 py-3 shadow-xs transition-all duration-200 lg:max-w-none ${
                      isHighlighted
                        ? "border-[#1A73E8]/50 shadow-[0_8px_24px_-6px_rgba(26,115,232,0.16)]"
                        : "border-[#E2E8F0]"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${branch.accentBg} ${branch.accentText} ${branch.accentBorder}`}
                      >
                        <BranchIcon size={18} strokeWidth={2} />
                      </div>
                      <div className="text-left">
                        <h4 className="text-[15px] font-semibold text-[#0F172A]">
                          {branch.category}
                        </h4>
                        <p className="text-[12px] text-[#64748B]">
                          {branch.subtitle}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-semibold text-[#475569]">
                      {branch.items.length}
                    </span>
                  </div>

                  {/* SUB-ITEMS TREE LIST */}
                  <div className="relative mt-5 flex w-full max-w-[340px] flex-col gap-3.5 pl-6 lg:max-w-none lg:pl-7">
                    {/* Continuous Vertical Tree Guide Line */}
                    <div
                      aria-hidden="true"
                      className={`absolute bottom-7 left-2.5 top-[-12px] w-[1.5px] transition-colors duration-200 lg:left-3 ${
                        isHighlighted ? "bg-[#1A73E8]/60" : "bg-[#E2E8F0]"
                      }`}
                    />

                    {branch.items.map((item) => {
                      const ItemIcon = item.icon;

                      return (
                        <div key={item.title} className="group relative w-full">
                          {/* Horizontal Connector Tick */}
                          <div
                            aria-hidden="true"
                            className="absolute -left-3.5 top-1/2 h-[1.5px] w-3.5 -translate-y-1/2 bg-[#CBD5E1] transition-colors duration-200 group-hover:bg-[#1A73E8] lg:-left-4 lg:w-4"
                          />

                          {/* Connector Node Dot */}
                          <span
                            aria-hidden="true"
                            className="absolute -left-[16px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border-2 border-[#94A3B8] bg-white transition-colors duration-200 group-hover:border-[#1A73E8] group-hover:bg-[#1A73E8] lg:-left-[19px]"
                          />

                          {/* FEATURE CARD */}
                          <Link
                            href={item.href}
                            className="flex items-start justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:shadow-[0_10px_25px_-8px_rgba(15,23,42,0.08)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                          >
                            <div className="flex items-start gap-3.5">
                              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F8FAFC] text-[#334155] ring-1 ring-[#E2E8F0] transition-colors duration-200 group-hover:bg-[#E8F0FE] group-hover:text-[#1A73E8] group-hover:ring-[#D2E3FC]">
                                <ItemIcon size={17} strokeWidth={2} />
                              </div>

                              <div>
                                <div className="mb-1 flex flex-wrap items-center gap-2">
                                  <h5 className="text-[14.5px] font-semibold text-[#0F172A] transition-colors group-hover:text-[#1A73E8]">
                                    {item.title}
                                  </h5>
                                  <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10.5px] font-medium text-[#475569] group-hover:bg-[#E8F0FE] group-hover:text-[#1967D2]">
                                    {item.badge}
                                  </span>
                                </div>
                                <p className="text-[13px] leading-[1.55] text-[#64748B]">
                                  {item.desc}
                                </p>
                              </div>
                            </div>

                            <ArrowUpRight
                              size={16}
                              aria-hidden="true"
                              className="mt-1 shrink-0 text-[#94A3B8] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#1A73E8]"
                            />
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}