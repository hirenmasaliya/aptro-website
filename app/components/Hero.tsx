"use client";

import React from "react";
import {
  Play,
  TrendingUp,
  Package,
  BarChart3,
  ArrowRight,
  Truck,
  Star,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { motion, type Easing, type Variants } from "framer-motion";

const materialEasing: Easing = [0.2, 0, 0, 1];

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.1,
    },
  },
};

const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: materialEasing,
    },
  },
};

const floatAnimation: Variants = {
  animate: {
    y: [0, -10, 0],
    transition: {
      duration: 5.5,
      repeat: Infinity,
      ease: "easeInOut",
    },
  },
};

const features = [
  { label: "1-Click GST Invoicing", Icon: TrendingUp },
  { label: "Real-Time Stock Sync", Icon: Package },
  { label: "Automated Staff Payroll", Icon: BarChart3 },
];

// JSON-LD Structured Data for GEO/GSO & AIO (AI Search Engines & Rich Snippets)
const softwareSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Aptro - GST Billing & Business Management App",
  operatingSystem: "Android, iOS, Web",
  applicationCategory: "BusinessApplication",
  applicationSubCategory: "Accounting & GST Invoicing Software",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "INR",
    description: "Free trial available for Indian SMEs and retailers",
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.8",
    ratingCount: "12450",
    bestRating: "5",
    worstRating: "1",
  },
  featureList: [
    "GST-compliant invoice generation (GSTR-1, GSTR-2B, GSTR-3B)",
    "Real-time inventory and barcode stock management",
    "B2B order tracking and e-Way bill generation",
    "Staff attendance and automated payroll calculation",
  ],
  areaServed: {
    "@type": "Country",
    name: "India",
  },
};

export default function Hero() {
  return (
    <header
      aria-label="Aptro GST Billing and Business Management App Overview"
      className="relative flex min-h-[92vh] flex-col items-center justify-center overflow-hidden bg-[#FAFBFD] pb-28 pt-10 lg:pb-32 lg:pt-14"
    >
      {/* Structured Data for AI Overviews (AIO) & Generative Engines (GSO/GEO) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />

      {/* Premium Layered Background Image & Soft Ambient Gradients */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {/* Replace '/images/hero-bg-pattern.jpg' with a subtle architectural/workspace or geometric mesh image */}
        <Image
          src="/images/hero-bg-pattern.jpg"
          alt=""
          fill
          priority
          quality={85}
          className="object-cover object-center opacity-[0.07] mix-blend-multiply"
        />
        {/* Subtle Dot Matrix Overlay for SaaS Precision */}
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(#CBD5E1 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />
        {/* Ambient Glows */}
        <div className="absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-[#1A73E8]/[0.07] blur-[120px]" />
        <div className="absolute -bottom-24 right-0 h-[550px] w-[550px] rounded-full bg-[#34A853]/[0.06] blur-[130px]" />
        {/* Bottom Fade to Seamless Page Transition */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white to-transparent" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-6">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Hero Content (7 Columns on Desktop) */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="flex max-w-2xl flex-col items-start text-left lg:col-span-7"
          >
            {/* Top Status & ASO/GEO Context Pill */}
            <motion.div
              variants={fadeUpItem}
              className="mb-6 flex flex-wrap items-center gap-2.5"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-white/90 px-3.5 py-1.5 text-[13px] font-medium text-[#1967D2] shadow-xs backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#1E8E3E] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#1E8E3E]" />
                </span>
                Made for Indian SMEs &amp; Retailers
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white/80 px-3 py-1.5 text-[12px] font-medium text-[#475569] backdrop-blur-md">
                <ShieldCheck size={14} className="text-[#1E8E3E]" />
                100% GST &amp; e-Invoice Ready
              </span>
            </motion.div>

            {/* Primary H1 Optimized for Search & AI Intent */}
            <motion.h1
              variants={fadeUpItem}
              className="mb-5 text-4xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#0F172A] sm:text-5xl md:text-[56px]"
            >
              Best GST Billing &amp;{" "}
              <span className="bg-gradient-to-r from-[#1A73E8] via-[#1557B0] to-[#0D9488] bg-clip-text text-transparent">
                Inventory App
              </span>{" "}
              for Small Businesses
            </motion.h1>

            {/* AIO / GSO Answer-First Summary Paragraph */}
            <motion.p
              variants={fadeUpItem}
              className="mb-8 max-w-xl text-[16px] font-normal leading-[1.65] text-[#475569] md:text-[18px]"
            >
              <strong>Aptro</strong> is an all-in-one mobile and desktop business
              management app built for Indian wholesalers, retailers, and
              distributors to create GST invoices, track live stock, manage B2B
              orders, and automate staff payroll in seconds.
            </motion.p>

            {/* Primary & Secondary CTAs + ASO Store Direct Badges */}
            <motion.div
              variants={fadeUpItem}
              className="z-20 mb-8 flex w-full flex-col items-stretch gap-3.5 sm:w-auto sm:flex-row sm:items-center"
            >
              <Link
                href="/download"
                aria-label="Download Aptro GST Billing App for Android, iOS, and Desktop"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-[#1A73E8] px-7 py-3.5 text-[15px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(26,115,232,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1557B0] hover:shadow-[0_12px_24px_-6px_rgba(26,115,232,0.6)]"
              >
                Download Free App
                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </Link>

              <a
                href="#demo"
                aria-label="Watch 60-second interactive demo of Aptro GST billing"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full border border-[#CBD5E1] bg-white/90 px-6 py-3.5 text-[15px] font-medium text-[#1E293B] shadow-2xs backdrop-blur-sm transition-all duration-200 hover:border-[#1A73E8] hover:bg-[#F8FAFC] hover:text-[#1A73E8]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8F0FE] text-[#1A73E8] transition-colors group-hover:bg-[#1A73E8] group-hover:text-white"
                >
                  <Play size={11} className="ml-0.5" fill="currentColor" />
                </span>
                See How It Works
              </a>
            </motion.div>

            {/* ASO Social Proof Strip (App Store Rating & Active SMEs) */}
            <motion.div
              variants={fadeUpItem}
              className="mb-9 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-[#E2E8F0]/80 py-3.5 text-[13px] text-[#475569]"
            >
              <div className="flex items-center gap-2">
                <div className="flex items-center text-[#F59E0B]" aria-label="4.8 out of 5 stars">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
                <span className="font-semibold text-[#0F172A]">4.8/5</span>
                <span>on Play Store &amp; App Store</span>
              </div>

              <span className="hidden h-4 w-[1px] bg-[#CBD5E1] sm:inline-block" />

              <div className="flex items-center gap-1.5">
                <CheckCircle2 size={15} className="text-[#1E8E3E]" />
                <span>
                  Trusted by <strong className="text-[#0F172A]">50,000+</strong> Indian Businesses
                </span>
              </div>
            </motion.div>

            {/* Feature Pills */}
            <motion.ul
              variants={fadeUpItem}
              aria-label="Core Aptro capabilities"
              className="m-0 flex list-none flex-wrap items-center gap-3 p-0"
            >
              {features.map(({ label, Icon }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 rounded-lg border border-[#E2E8F0] bg-white/80 px-3.5 py-2 text-[13px] font-medium text-[#334155] shadow-2xs backdrop-blur-sm"
                >
                  <Icon
                    size={16}
                    aria-hidden="true"
                    className="text-[#1A73E8]"
                  />
                  {label}
                </li>
              ))}
            </motion.ul>
          </motion.div>

          {/* Right Column: Interactive Product Visual (5 Columns on Desktop) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{
              duration: 0.65,
              ease: materialEasing,
              delay: 0.15,
            }}
            className="relative mt-8 flex w-full justify-center lg:col-span-5 lg:mt-0 lg:justify-end"
          >
            {/* Decorative Halo Behind Phone */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[440px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-[48px] bg-gradient-to-tr from-[#D2E3FC] via-[#E8F0FE] to-[#CCFBF1] opacity-80 blur-md lg:left-auto lg:right-2 lg:translate-x-0"
            />

            <motion.div
              variants={floatAnimation}
              animate="animate"
              className="relative"
            >
              {/* Realistic Device Frame */}
              <div className="relative aspect-[9/19.5] w-[260px] overflow-hidden rounded-[40px] border-[9px] border-[#0F172A] bg-[#0F172A] shadow-[0_25px_60px_-15px_rgba(15,23,42,0.3)] ring-1 ring-white/20 sm:w-[305px]">
                {/* Dynamic Island / Speaker Notch */}
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-2.5 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-black"
                />
                <Image
                  src="/images/dashboard.png"
                  alt="Aptro mobile app dashboard showing daily GST sales, low stock alerts, and one-tap invoice creation"
                  fill
                  priority
                  sizes="(max-width: 640px) 260px, 305px"
                  className="object-cover"
                />
              </div>

              {/* Top-Right Floating Glass Card: AI/GST Insight */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.45,
                  ease: materialEasing,
                }}
                className="absolute -right-4 top-12 z-20 hidden items-center gap-3 rounded-2xl border border-white/80 bg-white/95 p-3.5 shadow-[0_12px_30px_-8px_rgba(15,23,42,0.12)] backdrop-blur-md sm:flex lg:-right-8"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F4EA] text-[#1E8E3E]">
                  <Sparkles size={18} />
                </div>
                <div>
                  <p className="text-[12px] font-semibold text-[#0F172A]">
                    GSTR-1 Auto-Synced
                  </p>
                  <p className="text-[11px] font-medium text-[#1E8E3E]">
                    +24% Revenue this week
                  </p>
                </div>
              </motion.div>

              {/* Bottom-Left Floating Glass Card: Order Notification */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.55,
                  ease: materialEasing,
                }}
                className="absolute -bottom-5 -left-4 z-20 flex min-w-[235px] items-center gap-3.5 rounded-2xl border border-white/80 bg-white/95 p-3.5 shadow-[0_15px_35px_-10px_rgba(15,23,42,0.16)] backdrop-blur-md sm:-left-12"
              >
                <div
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FE] text-[#1A73E8]"
                >
                  <Truck size={20} />
                </div>

                <div className="pr-1">
                  <p className="mb-0.5 text-[13px] font-semibold text-[#0F172A]">
                    B2B Order Shipped
                  </p>
                  <p className="text-[11.5px] font-medium text-[#64748B]">
                    e-Invoice #18 &amp; e-Way Bill Ready
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </header>
  );
}