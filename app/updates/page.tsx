"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Rocket,
  Bug,
  Zap,
  ArrowRight,
  Calendar,
  Sparkles,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  Mail,
  Link as LinkIcon,
  Check,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion, type Variants, type Easing } from "framer-motion";

const materialEasing: Easing = [0.2, 0, 0, 1];

const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 16 },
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
    transition: { staggerChildren: 0.07, delayChildren: 0.08 },
  },
};

type ChangeType = "Feature" | "Improvement" | "Fix" | "Security";

interface ChangeItem {
  type: ChangeType;
  text: string;
}

interface Release {
  version: string;
  build: string;
  date: string;
  title: string;
  description: string;
  changes: ChangeItem[];
  isLatest: boolean;
}

// Current version v1.8.6 with +1 version increments
const releases: Release[] = [
  {
    version: "v1.8.6",
    build: "Build 26",
    date: "November 28, 2026",
    title: "Tally-Style Ledgers & Faster GST Billing",
    description:
      "Refined invoice printing templates, clearer party balance statements, and smoother multi-device sync for daily shop and wholesale billing.",
    changes: [
      {
        type: "Feature",
        text: "Tally-Style Ledger PDFs: Generate clean debit/credit party statements with opening and closing balances for quick sharing.",
      },
      {
        type: "Improvement",
        text: "Faster Invoice & Stock Sync: Reduced bill save latency and kept item quantities synced across mobile and web.",
      },
      {
        type: "Fix",
        text: "Fixed a minor alignment issue on compact invoice layouts when line items include long product descriptions.",
      },
      {
        type: "Security",
        text: "Strengthened session token handling and account access checks across workspace views.",
      },
    ],
    isLatest: true,
  },
  {
    version: "v1.8.5",
    build: "Build 25",
    date: "November 12, 2026",
    title: "B2B Order & Payment Allocation Polish",
    description:
      "Improved how partial payments allocate against open orders and bills, with cleaner status badges and day-book filtering.",
    changes: [
      {
        type: "Feature",
        text: "Partial Payment Allocation: Match received or paid amounts cleanly against pending bills and track remaining dues.",
      },
      {
        type: "Improvement",
        text: "Day Book & Filter Speed: Faster date, party, and payment-mode filtering on large transaction histories.",
      },
      {
        type: "Fix",
        text: "Resolved an issue where recently settled invoices still showed stale pending amounts until refresh.",
      },
    ],
    isLatest: false,
  },
  {
    version: "v1.8.4",
    build: "Build 24",
    date: "October 24, 2026",
    title: "Inventory Alerts & Plan Feature Controls",
    description:
      "Added clearer low-stock indicators and refined plan-based feature access across billing, inventory, and payroll modules.",
    changes: [
      {
        type: "Feature",
        text: "Low-Stock Threshold Indicators: Spot items running low on stock directly from your inventory list.",
      },
      {
        type: "Improvement",
        text: "Cleaner Navigation & Tabs: Streamlined bottom and top navigation spacing for one-handed use on phones.",
      },
      {
        type: "Fix",
        text: "Fixed screen scroll reset when switching between ledger and report tabs.",
      },
    ],
    isLatest: false,
  },
  {
    version: "v1.8.3",
    build: "Build 23",
    date: "October 05, 2026",
    title: "Staff Attendance & Payroll Workflow",
    description:
      "Streamlined daily staff attendance logging, advance tracking, and monthly salary calculation alongside business records.",
    changes: [
      {
        type: "Feature",
        text: "Daily Attendance & Advances: Record check-ins, leaves, and staff salary advances in one organized view.",
      },
      {
        type: "Improvement",
        text: "Readable Rupee Formatting: Standardized Indian Rupee formatting across summaries, bills, and reports.",
      },
      {
        type: "Fix",
        text: "Fixed a rare crash when opening employee records with empty optional notes.",
      },
    ],
    isLatest: false,
  },
  {
    version: "v1.8.2",
    build: "Build 22",
    date: "September 16, 2026",
    title: "GST Tax Breakdown & Offline Resilience",
    description:
      "Improved CGST, SGST, and IGST calculation clarity and made local caching more resilient on patchy connections.",
    changes: [
      {
        type: "Feature",
        text: "Clear CGST / SGST / IGST Totals: Added itemized tax summaries for GST-enabled invoices and reports.",
      },
      {
        type: "Improvement",
        text: "Local Cache Reliability: Better handling of cached business data when switching between mobile data and Wi-Fi.",
      },
      {
        type: "Security",
        text: "Updated transport security settings for all API and cloud sync requests.",
      },
    ],
    isLatest: false,
  },
];

const BadgeIcon = ({
  type,
  size = 13,
}: {
  type: ChangeType;
  size?: number;
}) => {
  switch (type) {
    case "Feature":
      return <Sparkles size={size} className="text-[#1A73E8]" aria-hidden="true" />;
    case "Improvement":
      return <Cpu size={size} className="text-[#16A34A]" aria-hidden="true" />;
    case "Fix":
      return <Bug size={size} className="text-[#D97706]" aria-hidden="true" />;
    case "Security":
      return (
        <ShieldCheck size={size} className="text-[#DC2626]" aria-hidden="true" />
      );
    default:
      return <Zap size={size} className="text-[#475569]" aria-hidden="true" />;
  }
};

const getTagBadge = (type: ChangeType) => {
  const styles: Record<ChangeType, string> = {
    Feature: "bg-[#E8F0FE] text-[#1967D2] border-[#D2E3FC]",
    Improvement: "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]",
    Fix: "bg-[#FEF7E0] text-[#B06000] border-[#FEEFC3]",
    Security: "bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold ${styles[type]}`}
    >
      <BadgeIcon type={type} />
      <span>{type === "Fix" ? "Bug Fix" : type}</span>
    </span>
  );
};

export default function UpdatesPage() {
  const reduce = useReducedMotion();
  const [activeFilter, setActiveFilter] = useState<ChangeType | "All">("All");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(releases[0].version);
  const [copiedVersion, setCopiedVersion] = useState<string | null>(null);

  const filteredReleases = useMemo(() => {
    return releases
      .map((release) => {
        if (activeFilter === "All") return release;
        const filteredChanges = release.changes.filter(
          (item) => item.type === activeFilter
        );
        return filteredChanges.length > 0
          ? { ...release, changes: filteredChanges }
          : null;
      })
      .filter(Boolean) as Release[];
  }, [activeFilter]);

  const filterCounts = useMemo(() => {
    const counts: Record<ChangeType | "All", number> = {
      All: releases.length,
      Feature: 0,
      Improvement: 0,
      Fix: 0,
      Security: 0,
    };
    releases.forEach((r) => {
      r.changes.forEach((c) => {
        counts[c.type]++;
      });
    });
    return counts;
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );

    const elements = document.querySelectorAll("article[data-release-card]");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, [filteredReleases]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail("");
    }
  };

  const copyLink = (version: string) => {
    const url = `${window.location.origin}${window.location.pathname}#${version}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopiedVersion(version);
      window.setTimeout(() => setCopiedVersion(null), 2000);
    });
  };

  const filters: ("All" | ChangeType)[] = [
    "All",
    "Feature",
    "Improvement",
    "Fix",
    "Security",
  ];

  const updatesSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Aptro Release Notes & Changelog (Current v1.8.6)",
    description:
      "Release history for Aptro GST billing, inventory, ledger, and business management app, featuring current version v1.8.6 and incremental releases.",
  };

  return (
    <main className="relative min-h-screen overflow-x-clip bg-[#FAFBFD] pb-28 pt-24 text-[#0F172A] selection:bg-[#D3E3FD] selection:text-[#041E49] lg:pt-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(updatesSchema).replace(/</g, "\\u003c"),
        }}
      />

      {/* Ambient Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div
          className="absolute inset-0 opacity-[0.3]"
          style={{
            backgroundImage: "radial-gradient(#CBD5E1 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="absolute left-1/2 top-12 h-[320px] w-[680px] -translate-x-1/2 rounded-full bg-[#1A73E8]/[0.05] blur-[110px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* --- Header Section --- */}
        <motion.header
          variants={reduce ? undefined : staggerContainer}
          initial={reduce ? false : "hidden"}
          animate="show"
          className="mb-12 max-w-3xl"
        >
          <motion.div
            variants={reduce ? undefined : fadeUpItem}
            className="mb-5 inline-flex flex-wrap items-center gap-2 rounded-full border border-[#D2E3FC] bg-white px-4 py-1.5 text-[13px] font-semibold text-[#1967D2] shadow-2xs"
          >
            <Rocket size={15} className="text-[#1A73E8]" aria-hidden="true" />
            <span>Aptro Changelog · Current Version v1.8.6</span>
          </motion.div>

          <motion.h1
            variants={reduce ? undefined : fadeUpItem}
            className="mb-4 text-4xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#0F172A] sm:text-5xl lg:text-[54px]"
          >
            Release notes &amp;{" "}
            <span className="bg-gradient-to-r from-[#1A73E8] to-[#0D9488] bg-clip-text text-transparent">
              version updates
            </span>
          </motion.h1>

          <motion.p
            variants={reduce ? undefined : fadeUpItem}
            className="max-w-2xl text-[16px] leading-[1.68] text-[#475569] sm:text-[18px]"
          >
            Currently on <strong>v1.8.6</strong>. Track every{" "}
            <strong>+1</strong> release across GST billing, inventory, party
            ledgers, and performance improvements.
          </motion.p>
        </motion.header>

        {/* --- Interactive Filter Chips --- */}
        <div
          role="group"
          aria-label="Filter changelog items by type"
          className="sticky top-16 z-20 -mx-4 mb-10 flex items-center gap-2 overflow-x-auto border-y border-[#E2E8F0]/80 bg-[#FAFBFD]/95 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:px-4 lg:static lg:mx-0 lg:border-none lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none"
        >
          <span className="mr-1 shrink-0 text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
            Filter:
          </span>
          {filters.map((filter) => {
            const isSelected = activeFilter === filter;
            const count = filterCounts[filter];
            if (filter !== "All" && count === 0) return null;

            return (
              <button
                key={filter}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setActiveFilter(filter)}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-[13.5px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                  isSelected
                    ? "bg-[#1A73E8] text-white shadow-[0_6px_16px_-4px_rgba(26,115,232,0.45)]"
                    : "border border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                }`}
              >
                <span>{filter === "All" ? "All Updates" : filter}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                    isSelected
                      ? "bg-white/20 text-white"
                      : "bg-[#F1F5F9] text-[#64748B]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* --- Core Content Grid Layout --- */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Sticky Version Jump */}
          <aside
            aria-label="Version timeline navigation"
            className="hidden lg:sticky lg:top-28 lg:col-span-3 lg:block"
          >
            <div className="rounded-[24px] border border-[#E2E8F0] bg-white p-5 shadow-2xs">
              <div className="mb-3 flex items-center justify-between px-2">
                <h2 className="text-[12px] font-bold uppercase tracking-wider text-[#64748B]">
                  Versions (+1)
                </h2>
                <span className="rounded-md bg-[#E6F4EA] px-2 py-0.5 text-[11px] font-semibold text-[#137333]">
                  v1.8.6 Live
                </span>
              </div>

              <nav className="relative flex flex-col gap-1">
                {releases.map((r) => {
                  const isActive = activeSection === r.version;
                  return (
                    <a
                      key={r.version}
                      href={`#${r.version}`}
                      onClick={() => setActiveSection(r.version)}
                      className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-all ${
                        isActive
                          ? "bg-[#E8F0FE] text-[#1967D2] ring-1 ring-[#D2E3FC]"
                          : "text-[#334155] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          isActive ? "bg-[#1A73E8]" : "bg-[#CBD5E1]"
                        }`}
                      />
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="text-[14px] font-semibold">
                            {r.version}
                          </span>
                          {r.isLatest && (
                            <span className="rounded-md bg-[#1A73E8] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              Current
                            </span>
                          )}
                        </div>
                        <span className="mt-0.5 text-[12px] text-[#64748B]">
                          {r.date}
                        </span>
                      </div>
                    </a>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Right Column: Release Cards */}
          <div className="space-y-7 lg:col-span-9">
            <AnimatePresence mode="popLayout">
              {filteredReleases.length === 0 ? (
                <motion.div
                  initial={reduce ? false : { opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.25, ease: materialEasing }}
                  className="flex flex-col items-center rounded-[28px] border border-[#E2E8F0] bg-white p-14 text-center shadow-2xs"
                >
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#F1F5F9] text-[#64748B]">
                    <Rocket size={24} aria-hidden="true" />
                  </div>
                  <h2 className="mb-2 text-xl font-semibold text-[#0F172A]">
                    No matching updates
                  </h2>
                  <p className="mb-6 text-[15px] text-[#475569]">
                    No release notes match this filter right now.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveFilter("All")}
                    className="rounded-full bg-[#1A73E8] px-6 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#1557B0]"
                  >
                    Show All Updates
                  </button>
                </motion.div>
              ) : (
                filteredReleases.map((release) => (
                  <motion.article
                    layout
                    id={release.version}
                    data-release-card
                    initial={reduce ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    exit={reduce ? undefined : { opacity: 0, y: -12 }}
                    transition={{ duration: 0.35, ease: materialEasing }}
                    key={release.version}
                    className={`relative scroll-mt-28 overflow-hidden rounded-[28px] border bg-white p-6 transition-all sm:p-8 md:p-10 ${
                      release.isLatest
                        ? "border-[#93C5FD] shadow-[0_14px_36px_-12px_rgba(26,115,232,0.14)] ring-2 ring-[#E8F0FE]"
                        : "border-[#E2E8F0] shadow-2xs hover:border-[#CBD5E1] hover:shadow-md"
                    }`}
                  >
                    {/* Header Row */}
                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[#F1F5F9] pb-5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span
                          className={`rounded-full px-4 py-1.5 text-[14.5px] font-semibold ${
                            release.isLatest
                              ? "bg-[#1A73E8] text-white"
                              : "bg-[#F1F5F9] text-[#0F172A]"
                          }`}
                        >
                          {release.version}
                        </span>
                        {release.isLatest && (
                          <span className="rounded-full bg-[#E6F4EA] px-3 py-1 text-[11.5px] font-semibold text-[#137333]">
                            Current Release
                          </span>
                        )}
                        <span className="rounded-lg border border-[#E2E8F0] bg-[#FAFBFD] px-2.5 py-1 font-mono text-[12.5px] text-[#475569]">
                          {release.build}
                        </span>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 text-[13.5px] font-medium text-[#64748B]">
                          <Calendar size={15} aria-hidden="true" />
                          <time dateTime={new Date(release.date).toISOString()}>
                            {release.date}
                          </time>
                        </div>

                        <button
                          type="button"
                          onClick={() => copyLink(release.version)}
                          className="rounded-full border border-[#E2E8F0] bg-[#FAFBFD] p-2 text-[#475569] transition-colors hover:border-[#1A73E8] hover:text-[#1A73E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                          aria-label={`Copy direct link to ${release.version}`}
                          title="Copy direct link"
                        >
                          {copiedVersion === release.version ? (
                            <Check
                              size={16}
                              className="text-[#16A34A]"
                              aria-hidden="true"
                            />
                          ) : (
                            <LinkIcon size={16} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Title, Description & Changes */}
                    <div>
                      <h2 className="mb-2.5 text-2xl font-semibold tracking-tight text-[#0F172A] md:text-[28px]">
                        {release.title}
                      </h2>
                      <p className="mb-7 max-w-3xl text-[15.5px] leading-[1.65] text-[#475569]">
                        {release.description}
                      </p>

                      <div className="space-y-3">
                        {release.changes.map((change, i) => (
                          <div
                            key={i}
                            className="flex flex-col gap-2.5 rounded-2xl border border-[#F1F5F9] bg-[#FAFBFD] p-4 transition-colors hover:border-[#E2E8F0] hover:bg-white sm:flex-row sm:items-start sm:gap-4"
                          >
                            <div className="shrink-0">
                              {getTagBadge(change.type)}
                            </div>
                            <p className="text-[14.5px] leading-[1.6] text-[#334155]">
                              {change.text.includes(":") ? (
                                <>
                                  <span className="font-semibold text-[#0F172A]">
                                    {change.text.split(":")[0]}:
                                  </span>
                                  {change.text.substring(
                                    change.text.indexOf(":") + 1
                                  )}
                                </>
                              ) : (
                                change.text
                              )}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.article>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* --- Release Subscription Banner --- */}
        <section aria-labelledby="subscribe-heading" className="mt-24 w-full">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.48, ease: materialEasing }}
            className="relative isolate flex flex-col items-center justify-between gap-8 overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1A73E8] p-8 text-white shadow-[0_24px_60px_-15px_rgba(26,115,232,0.32)] md:flex-row md:p-12"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-[#38BDF8]/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -left-16 -z-10 h-72 w-72 rounded-full bg-[#34D399]/15 blur-3xl"
            />

            <div className="relative z-10 max-w-xl">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#BAE6FD] backdrop-blur-sm">
                <Mail size={22} aria-hidden="true" />
              </div>
              <h2
                id="subscribe-heading"
                className="mb-2.5 text-2xl font-semibold tracking-tight text-white md:text-3xl"
              >
                Get notified on every +1 release
              </h2>
              <p className="text-[15.5px] leading-[1.65] text-white/85">
                Receive release notes when new billing tools, ledger upgrades,
                and fixes ship after v1.8.6.
              </p>
            </div>

            <div className="relative z-10 w-full max-w-md md:w-auto md:min-w-[340px]">
              {subscribed ? (
                <div className="flex items-center gap-3 rounded-2xl border border-[#86EFAC]/30 bg-[#16A34A]/20 p-4 text-[14.5px] font-medium text-[#DCFCE7] backdrop-blur-sm">
                  <CheckCircle2
                    size={22}
                    className="shrink-0 text-[#86EFAC]"
                    aria-hidden="true"
                  />
                  <span>You&apos;re subscribed to Aptro release updates.</span>
                </div>
              ) : (
                <form
                  onSubmit={handleSubscribe}
                  className="flex flex-col gap-3 sm:flex-row"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your business email"
                    aria-label="Business email for release updates"
                    className="flex-1 rounded-full border border-white/25 bg-white/10 px-5 py-3.5 text-[14.5px] text-white placeholder:text-white/60 backdrop-blur-sm transition-all focus:border-white focus:bg-white/20 focus:outline-none focus:ring-2 focus:ring-white/40"
                  />
                  <button
                    type="submit"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-7 py-3.5 text-[14.5px] font-semibold text-[#0F172A] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
                  >
                    <span>Subscribe</span>
                    <ArrowRight
                      size={17}
                      className="text-[#1A73E8]"
                      aria-hidden="true"
                    />
                  </button>
                </form>
              )}
              <p className="mt-3.5 pl-2 text-center text-[12px] text-white/70 sm:text-left">
                Major release notes only. No spam.
              </p>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}