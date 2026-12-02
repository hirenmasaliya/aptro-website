"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  PlayCircle,
  FileText,
  Package,
  ShoppingCart,
  CreditCard,
  Users,
  ExternalLink,
  Globe,
  Compass,
  Shield,
  FileCheck,
  Smartphone,
  X,
  ArrowRight,
  MessageSquare,
  Sparkles,
  BookOpen,
  Video,
  RotateCcw,
  Tag,
  ChevronDown,
  Receipt,
  CheckCircle2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const popularSearches = [
  "GST & Non-GST invoice",
  "Estimates & Quotations",
  "Sales & Purchase Return",
  "Price Maker",
  "Tally ledger PDF",
  "Low stock alerts",
  "Staff attendance & payroll",
];

interface HelpSection {
  title: string;
  description: string;
  articleCount: string;
  highlights: string[];
  keywords: string[];
  icon: React.ComponentType<{ size?: number; className?: string }>;
  iconBg: string;
  href: string;
}

const helpSections: HelpSection[] = [
  {
    title: "Getting Started & Business Setup",
    description:
      "Create your account, add your business name, logo, GSTIN, bank details, and thermal or A4 print preferences.",
    articleCount: "6 guides",
    highlights: ["Business profile & GSTIN", "Custom invoice logo & signature"],
    keywords: [
      "account",
      "setup",
      "gstin",
      "profile",
      "logo",
      "print",
      "thermal",
      "a4",
      "start",
    ],
    icon: PlayCircle,
    iconBg: "bg-[#E8F0FE] text-[#1A73E8]",
    href: "/docs/getting-started",
  },
  {
    title: "GST Billing, Estimates & Invoices",
    description:
      "Create GST and non-GST sales invoices, send professional estimates/quotations, and convert quotes to bills in one tap.",
    articleCount: "10 guides",
    highlights: ["CGST / SGST / IGST auto-calc", "1-click Estimate to Invoice"],
    keywords: [
      "gst",
      "non-gst",
      "invoice",
      "estimates",
      "quotations",
      "tax",
      "pdf",
      "whatsapp",
      "billing",
    ],
    icon: FileText,
    iconBg: "bg-[#EEF2FF] text-[#4338CA]",
    href: "/docs/invoices",
  },
  {
    title: "Purchases, Sales & Purchase Returns",
    description:
      "Record supplier purchase bills, issue credit/debit notes for sales returns and purchase returns, and keep tax ledgers accurate.",
    articleCount: "7 guides",
    highlights: ["Purchase Invoice entry", "Sales Return & Purchase Return"],
    keywords: [
      "purchase invoice",
      "sales return",
      "purchase return",
      "credit note",
      "debit note",
      "vendor",
      "supplier",
    ],
    icon: RotateCcw,
    iconBg: "bg-[#FEF2F2] text-[#DC2626]",
    href: "/docs/returns-purchases",
  },
  {
    title: "Inventory, Barcodes & Price Maker",
    description:
      "Manage SKUs, batch/expiry dates, barcode labels, low-stock alerts, and calculate selling margins with Price Maker.",
    articleCount: "9 guides",
    highlights: ["Price Maker margin tool", "Barcode & low-stock alerts"],
    keywords: [
      "add new product",
      "stock",
      "inventory",
      "price maker",
      "margin",
      "barcode",
      "batch",
      "expiry",
      "low stock",
    ],
    icon: Package,
    iconBg: "bg-[#E6F4EA] text-[#137333]",
    href: "/docs/inventory",
  },
  {
    title: "B2B Orders & Party Digital Khata",
    description:
      "Track wholesale B2B orders from entry to dispatch, manage customer/vendor udhar balances, and send WhatsApp reminders.",
    articleCount: "6 guides",
    highlights: ["B2B order tracking", "Party-wise udhar & reminders"],
    keywords: [
      "order",
      "b2b",
      "khata",
      "udhar",
      "delivery",
      "dispatch",
      "whatsapp reminder",
      "party",
    ],
    icon: ShoppingCart,
    iconBg: "bg-[#FEF7E0] text-[#B06000]",
    href: "/docs/orders",
  },
  {
    title: "Payments, Tally Ledgers & GST Reports",
    description:
      "Allocate partial payments to bills, review Day Book cashflow, and export Tally-style PDF ledgers and GSTR-1/2B/3B reports.",
    articleCount: "8 guides",
    highlights: ["Tally-style PDF ledger", "GSTR-1, 2B & 3B CA exports"],
    keywords: [
      "tally ledger pdf",
      "payment",
      "allocate",
      "day book",
      "gstr",
      "report",
      "ca",
      "profit and loss",
    ],
    icon: CreditCard,
    iconBg: "bg-[#CCFBF1] text-[#0F766E]",
    href: "/docs/payments",
  },
  {
    title: "Staff Attendance & Payroll",
    description:
      "Log daily staff check-ins, track leaves and salary advances, and generate monthly payroll slips automatically.",
    articleCount: "5 guides",
    highlights: ["Daily attendance & advances", "Auto monthly salary slips"],
    keywords: [
      "staff attendance",
      "payroll",
      "salary",
      "advance",
      "employee",
      "slip",
    ],
    icon: Users,
    iconBg: "bg-[#F3E8FD] text-[#7E22CE]",
    href: "/docs/staff-payroll",
  },
  {
    title: "Multi-Device Sync, Roles & Plans",
    description:
      "Sync data across Android and Web, control staff permissions, manage subscriptions, and add usage add-ons.",
    articleCount: "5 guides",
    highlights: ["Android & Web real-time sync", "Staff permissions & add-ons"],
    keywords: [
      "sync",
      "user roles",
      "subscription",
      "plan",
      "addon",
      "reset password",
      "backup",
    ],
    icon: Tag,
    iconBg: "bg-[#E0F2FE] text-[#0369A1]",
    href: "/docs/settings",
  },
];

const quickGuides = [
  {
    q: "How do I convert an Estimate into a GST Invoice?",
    a: "Open Estimates from your billing menu, select the saved quotation, and tap 'Convert to Invoice'. Aptro copies all items, party GSTIN, and tax rates automatically and deducts stock upon saving.",
    tag: "Billing",
  },
  {
    q: "How do Sales Return and Purchase Return adjust my stock and GST?",
    a: "When you record a Sales Return, returned quantities are added back to your live inventory and credited to the customer's ledger. Recording a Purchase Return reduces stock and adjusts your supplier payable balance.",
    tag: "Returns",
  },
  {
    q: "How does Price Maker help set product selling prices?",
    a: "Enter your purchase cost, desired profit margin percentage, and GST slab in Price Maker to immediately calculate the exact base price and GST-inclusive selling price before updating your catalog.",
    tag: "Inventory",
  },
  {
    q: "How can I download a Tally-style party ledger PDF for my CA?",
    a: "Go to Reports or open any Customer/Vendor profile, select the date range, and tap 'Export Ledger PDF'. Aptro generates a debit/credit statement with opening balance, voucher details, and closing balance.",
    tag: "Reports",
  },
  {
    q: "How do I record partial payments against multiple pending bills?",
    a: "Open Payments, select the customer or supplier, enter the received or paid amount, and allocate it across one or more open invoices—pending balances update instantly.",
    tag: "Payments",
  },
];

const helpfulLinks = [
  {
    name: "Aptro Home",
    icon: Globe,
    href: "/",
  },
  {
    name: "Explore All Features",
    icon: Compass,
    href: "/features",
  },
  {
    name: "Free GST Invoice Generator",
    icon: Receipt,
    href: "/free-gst-invoice-generator",
  },
  {
    name: "Download Android App",
    icon: Smartphone,
    href: "/download",
  },
  {
    name: "Pricing & Add-on Plans",
    icon: Tag,
    href: "/pricing",
  },
  {
    name: "Privacy Policy",
    icon: Shield,
    href: "/privacy",
  },
  {
    name: "Terms of Service",
    icon: FileCheck,
    href: "/terms",
  },
];

export default function HelpCenterPage() {
  const [query, setQuery] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return helpSections;

    return helpSections.filter((section) => {
      const haystack = [
        section.title,
        section.description,
        ...section.highlights,
        ...section.keywords,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query]);

  const filteredGuides = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return quickGuides;

    return quickGuides.filter((item) =>
      `${item.q} ${item.a} ${item.tag}`.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <main className="min-h-screen bg-[#FAFBFD] pb-24 font-sans text-[#0F172A] selection:bg-[#D3E3FD] selection:text-[#041E49]">
      {/* Top App Bar with Aptro App Logo */}
      <header className="sticky top-0 z-50 flex h-16 w-full items-center justify-between border-b border-[#E2E8F0] bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-10">
        <div className="flex items-center gap-3">
          <Link
            href="/docs"
            className="group flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-2xs transition-transform duration-200 group-hover:scale-105">
              <Image
                src="/aptro_logo.png"
                alt="Aptro App Logo"
                width={32}
                height={32}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[17px] font-semibold tracking-tight text-[#0F172A]">
                Aptro Help Center
              </span>
              <span className="hidden rounded-md bg-[#E8F0FE] px-1.5 py-0.5 text-[10.5px] font-semibold text-[#1967D2] sm:inline-block">
                Docs
              </span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/contact"
            className="hidden rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-[13.5px] font-semibold text-[#0F172A] transition-colors hover:border-[#1A73E8] hover:text-[#1A73E8] sm:inline-flex"
          >
            Book Live Demo
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-[13.5px] font-medium text-[#475569] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A]"
            title="Return to Aptro website"
          >
            <X size={15} aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      {/* Hero Search Section */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-white px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#E8F0FE]/70 via-white to-white"
        />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-1 text-[12.5px] font-semibold text-[#1967D2]">
            <Sparkles size={13} aria-hidden="true" />
            <span>Aptro Product Guides &amp; Workflows</span>
          </div>

          <h1 className="mb-3.5 text-3xl font-semibold tracking-[-0.025em] text-[#0F172A] sm:text-5xl">
            How can we help you today?
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-[16px] leading-relaxed text-[#475569] sm:text-[17px]">
            Search guides for GST billing, Estimates, Sales &amp; Purchase
            Returns, Price Maker, Tally-style ledgers, and Staff Payroll.
          </p>

          {/* Interactive Search Input */}
          <div className="group relative mx-auto max-w-2xl">
            <Search
              className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-[#94A3B8] transition-colors group-focus-within:text-[#1A73E8]"
              size={20}
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Aptro features (e.g., Estimates, Price Maker, Sales Return, Tally PDF)..."
              aria-label="Search help center articles"
              className="w-full rounded-2xl border border-[#CBD5E1] bg-white py-4 pl-13 pr-24 text-[16px] text-[#0F172A] placeholder-[#94A3B8] shadow-[0_10px_30px_-12px_rgba(15,23,42,0.08)] transition-all hover:border-[#94A3B8] focus:border-[#1A73E8] focus:outline-none focus:ring-4 focus:ring-[#1A73E8]/15"
            />

            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-[#F1F5F9] px-3 py-1 text-[12px] font-semibold text-[#475569] hover:bg-[#E2E8F0] hover:text-[#0F172A]"
              >
                Clear
              </button>
            ) : (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 items-center gap-1 sm:flex"
              >
                <kbd className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-sans text-[11px] font-semibold text-[#64748B]">
                  ⌘
                </kbd>
                <kbd className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2 py-1 font-sans text-[11px] font-semibold text-[#64748B]">
                  K
                </kbd>
              </div>
            )}
          </div>

          {/* Quick Suggestion Chips */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-[13px] font-medium text-[#64748B]">
              Popular:
            </span>
            {popularSearches.map((term) => {
              const active = query.toLowerCase() === term.toLowerCase();
              return (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(active ? "" : term)}
                  className={`rounded-full border px-3.5 py-1.5 text-[13px] font-medium transition-all ${
                    active
                      ? "border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2]"
                      : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC] hover:text-[#0F172A]"
                  }`}
                >
                  {term}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 pt-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:pt-16">
        {/* Left Column: All 8 Aptro Module Categories + Quick How-To Guides */}
        <div className="space-y-12 lg:col-span-8">
          {/* Categories */}
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
                {query.trim()
                  ? `Matching modules (${filteredSections.length})`
                  : "Browse by Aptro Module"}
              </h2>
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="text-[13.5px] font-semibold text-[#1A73E8] hover:underline"
                >
                  Reset search
                </button>
              )}
            </div>

            {filteredSections.length === 0 && filteredGuides.length === 0 ? (
              <div className="flex flex-col items-center rounded-3xl border border-[#E2E8F0] bg-white p-12 text-center shadow-2xs">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F1F5F9] text-[#64748B]">
                  <BookOpen size={22} aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-[#0F172A]">
                  No guides matched &ldquo;{query}&rdquo;
                </h3>
                <p className="mt-1.5 max-w-md text-[14.5px] text-[#475569]">
                  Try searching for &ldquo;GST&rdquo;, &ldquo;Estimates&rdquo;,
                  &ldquo;Price Maker&rdquo;, &ldquo;Returns&rdquo;, or
                  &ldquo;Payroll&rdquo;, or ask our team directly.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="rounded-full border border-[#CBD5E1] bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC]"
                  >
                    View all modules
                  </button>
                  <Link
                    href="/contact"
                    className="rounded-full bg-[#1A73E8] px-5 py-2.5 text-[14px] font-semibold text-white hover:bg-[#1557B0]"
                  >
                    Ask Support
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2">
                {filteredSections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <Link
                      key={section.title}
                      href={section.href}
                      className="group flex flex-col rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#93C5FD] hover:shadow-[0_14px_34px_-12px_rgba(15,23,42,0.09)]"
                    >
                      <div className="mb-5 flex items-center justify-between">
                        <div
                          className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${section.iconBg}`}
                        >
                          <Icon size={23} aria-hidden="true" />
                        </div>
                        <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-[11.5px] font-semibold text-[#475569]">
                          {section.articleCount}
                        </span>
                      </div>

                      <h3 className="mb-2 text-[18px] font-semibold text-[#0F172A] transition-colors group-hover:text-[#1A73E8]">
                        {section.title}
                      </h3>

                      <p className="mb-4 text-[14.5px] leading-[1.6] text-[#475569]">
                        {section.description}
                      </p>

                      <ul className="mb-5 space-y-1.5 border-t border-[#F1F5F9] pt-3.5 text-[12.5px] font-medium text-[#334155]">
                        {section.highlights.map((h) => (
                          <li key={h} className="flex items-center gap-2">
                            <CheckCircle2
                              size={14}
                              className="shrink-0 text-[#16A34A]"
                              aria-hidden="true"
                            />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-auto flex items-center text-[14px] font-semibold text-[#1A73E8]">
                        <span>Read module guides</span>
                        <ArrowRight
                          size={16}
                          aria-hidden="true"
                          className="ml-1.5 transition-transform duration-200 group-hover:translate-x-1"
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          {/* Searchable Quick-Answer Workflows */}
          {filteredGuides.length > 0 && (
            <section aria-labelledby="quick-guides-heading" className="space-y-4">
              <h2
                id="quick-guides-heading"
                className="text-2xl font-semibold tracking-tight text-[#0F172A]"
              >
                Popular How-To Workflows
              </h2>

              <div className="space-y-3">
                {filteredGuides.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={item.q}
                      className={`overflow-hidden rounded-2xl border transition-colors ${
                        isOpen
                          ? "border-[#93C5FD] bg-white shadow-2xs"
                          : "border-[#E2E8F0] bg-white hover:border-[#CBD5E1]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                      >
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="rounded-md bg-[#E8F0FE] px-2 py-0.5 text-[11px] font-semibold text-[#1967D2]">
                            {item.tag}
                          </span>
                          <span className="text-[15px] font-semibold text-[#0F172A]">
                            {item.q}
                          </span>
                        </div>
                        <ChevronDown
                          size={18}
                          aria-hidden="true"
                          className={`shrink-0 text-[#64748B] transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#1A73E8]" : ""
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <p className="border-t border-[#F1F5F9] px-5 pb-4 pt-3 text-[14.5px] leading-[1.68] text-[#475569]">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right Column: Helpful Links & Support Widget */}
        <aside className="space-y-7 lg:col-span-4">
          <h2 className="text-2xl font-semibold tracking-tight text-[#0F172A]">
            Quick Links
          </h2>

          <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-2xs">
            <nav
              aria-label="Helpful Aptro resources"
              className="flex flex-col divide-y divide-[#F1F5F9]"
            >
              {helpfulLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    className="group flex items-center justify-between p-4 text-[14px] text-[#334155] transition-colors hover:bg-[#FAFBFD] hover:text-[#1A73E8]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-[#64748B] transition-colors group-hover:text-[#1A73E8]">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <span className="font-medium">{link.name}</span>
                    </div>
                    <ExternalLink
                      size={14}
                      aria-hidden="true"
                      className="text-[#CBD5E1] transition-colors group-hover:text-[#1A73E8]"
                    />
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Contact & Live Demo Support Card with Aptro Logo */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1A73E8] p-6 text-white shadow-[0_18px_40px_-14px_rgba(26,115,232,0.32)] sm:p-7">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-6 -top-6 opacity-10"
            >
              <MessageSquare size={110} />
            </div>

            <div className="relative z-10">
              <div className="mb-4 inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/10 px-3 py-2 backdrop-blur-sm">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white p-1">
                  <Image
                    src="/aptro_logo.png"
                    alt="Aptro Logo"
                    width={24}
                    height={24}
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="text-[12.5px] font-semibold text-white">
                  Aptro Support Team
                </span>
              </div>

              <h3 className="mb-2 text-[19px] font-semibold">
                Still need help?
              </h3>
              <p className="mb-6 text-[14px] leading-relaxed text-[#DBEAFE]">
                Book a free 15-minute live walkthrough in English, Hindi, or
                Gujarati—or send us a message and we&apos;ll reply within 24
                hours.
              </p>

              <div className="flex flex-col gap-2.5">
                <Link
                  href="/contact"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-[14px] font-semibold text-[#0F172A] shadow-sm transition-colors hover:bg-[#F8FAFC]"
                >
                  <Video
                    size={16}
                    className="text-[#1A73E8]"
                    aria-hidden="true"
                  />
                  <span>Book Demo or Contact Support</span>
                </Link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}