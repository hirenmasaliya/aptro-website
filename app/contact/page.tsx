"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  FileText,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Receipt,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
  type Variants,
} from "framer-motion";

const materialEasing = [0.2, 0, 0, 1] as const;

const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: materialEasing },
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

type ContactMode = "demo" | "support";

const BUSINESS_TYPES = [
  "Wholesaler / B2B Distributor",
  "Retail Shop / Kirana",
  "Textile / Apparel & Bandhani Trade",
  "Service Business / Agency",
  "CA / Tax Consultant",
  "Other Small Business",
];

const DEMO_SLOTS = [
  "Morning (10:30 AM – 1:00 PM IST)",
  "Afternoon (2:30 PM – 5:30 PM IST)",
  "Evening (6:00 PM – 8:00 PM IST)",
];

const DEMO_HIGHLIGHTS = [
  {
    icon: Receipt,
    title: "15-second GST & e-Way billing",
    desc: "See how CGST/SGST/IGST bills, estimates, and WhatsApp PDFs work in one tap.",
  },
  {
    icon: Users,
    title: "Party khata, udhar & staff payroll",
    desc: "Walk through party-wise ledger history, payment reminders, and daily attendance.",
  },
  {
    icon: FileText,
    title: "CA-ready GSTR-1 / 2B / 3B exports",
    desc: "Learn how your monthly sales, purchase returns, and Tally-style reports stay audit-ready.",
  },
];

const SUBJECT_PLACEHOLDERS: Record<string, string> = {
  "Book a Live Demo":
    "Share what you want to see most (e.g., GST billing, multi-godown stock, B2B credit ledger, or staff attendance)...",
  "General Inquiry": "Tell us how we can help your business...",
  "Sales & Pricing":
    "Share your business type, number of users/branches, or custom plan questions...",
  "Technical Support":
    "Include your device/app version, invoice or GST issue, and steps to reproduce...",
  Partnership:
    "Tell us about your agency, CA practice, or distribution network in India...",
};

const INITIAL_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  businessName: "",
  businessType: "Wholesaler / B2B Distributor",
  preferredDate: "",
  preferredSlot: "Morning (10:30 AM – 1:00 PM IST)",
  subject: "Book a Live Demo",
  message: "",
};

const contactSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": "https://aptro.vercel.app/contact/#webpage",
      url: "https://aptro.vercel.app/contact",
      name: "Contact Aptro & Book a Live GST Billing Demo",
      description:
        "Book a 15-minute live Aptro demo in English, Hindi, or Gujarati, or contact Aptro support for GST billing, inventory, and account assistance.",
      isPartOf: { "@id": "https://aptro.vercel.app/#website" },
      about: { "@id": "https://aptro.vercel.app/#organization" },
    },
    {
      "@type": "Organization",
      "@id": "https://aptro.vercel.app/#organization",
      name: "Aptro",
      url: "https://aptro.vercel.app",
      email: "aptrosuppor@gmail.com",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Jetpur",
        addressRegion: "Gujarat",
        addressCountry: "IN",
      },
      contactPoint: {
        "@type": "ContactPoint",
        email: "aptrosuppor@gmail.com",
        contactType: "customer support",
        availableLanguage: ["English", "Hindi", "Gujarati"],
        areaServed: "IN",
      },
    },
  ],
};

export default function ContactPage() {
  const prefersReducedMotion = useReducedMotion();
  const [mode, setMode] = useState<ContactMode>("demo");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedMode, setSubmittedMode] = useState<ContactMode>("demo");
  const [errorMessage, setErrorMessage] = useState("");
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);

  const handleModeSwitch = (nextMode: ContactMode) => {
    setMode(nextMode);
    setSubmitted(false);
    setErrorMessage("");
    setFormData((prev) => ({
      ...prev,
      subject: nextMode === "demo" ? "Book a Live Demo" : "General Inquiry",
    }));
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    if (errorMessage) setErrorMessage("");
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("aptrosuppor@gmail.com");
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");

    const payload = {
      ...formData,
      requestType: mode,
      subject:
        mode === "demo"
          ? `Live Demo Request (${formData.businessType})`
          : formData.subject,
    };

    try {
      const response = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Failed to send request.");
      }

      setSubmittedMode(mode);
      setFormData({
        ...INITIAL_FORM,
        subject: mode === "demo" ? "Book a Live Demo" : "General Inquiry",
      });
      setSubmitted(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again later.";
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main
      aria-labelledby="contact-page-heading"
      className="relative min-h-screen overflow-x-clip bg-[#FAFBFD] pb-28 pt-24 font-sans text-[#0F172A] selection:bg-[#D3E3FD] selection:text-[#041E49] lg:pt-28"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(contactSchema).replace(/</g, "\\u003c"),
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
        {/* Header */}
        <motion.header
          variants={prefersReducedMotion ? undefined : staggerContainer}
          initial={prefersReducedMotion ? false : "hidden"}
          animate="show"
          className="mx-auto mb-10 max-w-3xl text-center md:mb-12"
        >
          <motion.div
            variants={prefersReducedMotion ? undefined : fadeUpItem}
            className="mb-5 flex justify-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE]/90 px-4 py-1.5 text-[13px] font-medium text-[#1967D2] shadow-2xs">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#16A34A] opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#16A34A]" />
              </span>
              <span>Aptro Support &amp; Live Onboarding</span>
            </div>
          </motion.div>

          <motion.h1
            id="contact-page-heading"
            variants={prefersReducedMotion ? undefined : fadeUpItem}
            className="mb-4 text-3xl font-semibold leading-[1.15] tracking-[-0.025em] text-[#0F172A] sm:text-4xl lg:text-[48px]"
          >
            Book a free demo or{" "}
            <span className="bg-gradient-to-r from-[#1A73E8] to-[#0D9488] bg-clip-text text-transparent">
              reach our team
            </span>
          </motion.h1>

          <motion.p
            variants={prefersReducedMotion ? undefined : fadeUpItem}
            className="mx-auto max-w-2xl text-[16px] leading-[1.68] text-[#475569] md:text-[17.5px]"
          >
            Schedule a personalized 15-minute walkthrough of Aptro GST billing
            and inventory in English, Hindi, or Gujarati—or send a message for
            pricing, setup, and technical support.
          </motion.p>
        </motion.header>

        {/* Quick Contact Strip */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.08, ease: materialEasing }}
          className="mb-10 grid gap-4 sm:grid-cols-3"
        >
          <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-5 text-center shadow-2xs transition-all hover:border-[#CBD5E1] hover:shadow-sm">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1A73E8]">
              <Mail size={20} aria-hidden="true" />
            </div>
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
              Email Support
            </span>
            <a
              href="mailto:aptrosuppor@gmail.com"
              className="mt-1 text-[14.5px] font-semibold text-[#0F172A] hover:text-[#1A73E8] hover:underline"
            >
              aptrosuppor@gmail.com
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-[#F8FAFC] px-3.5 py-1 text-[12px] font-semibold text-[#475569] ring-1 ring-[#E2E8F0] transition-colors hover:bg-[#E8F0FE] hover:text-[#1967D2] hover:ring-[#D2E3FC]"
            >
              {copiedEmail ? (
                <>
                  <Check size={13} className="text-[#16A34A]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy size={13} aria-hidden="true" />
                  <span>Copy address</span>
                </>
              )}
            </button>
          </div>

          <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-5 text-center shadow-2xs transition-all hover:border-[#CBD5E1] hover:shadow-sm">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1A73E8]">
              <MapPin size={20} aria-hidden="true" />
            </div>
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
              Location
            </span>
            <p className="mt-1 text-[14.5px] font-semibold text-[#0F172A]">
              Jetpur, Gujarat, India
            </p>
            <span className="mt-2 text-[12.5px] text-[#64748B]">
              Serving businesses across India
            </span>
          </div>

          <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-white p-5 text-center shadow-2xs transition-all hover:border-[#CBD5E1] hover:shadow-sm">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1A73E8]">
              <Clock size={20} aria-hidden="true" />
            </div>
            <span className="text-[12px] font-semibold uppercase tracking-wider text-[#64748B]">
              Demo &amp; Support Hours
            </span>
            <p className="mt-1 text-[14.5px] font-semibold text-[#0F172A]">
              Mon – Sat · 10 AM – 8 PM IST
            </p>
            <span className="mt-2 text-[12.5px] text-[#64748B]">
              Typical reply under 24 hours
            </span>
          </div>
        </motion.div>

        {/* Main Two-Column Grid */}
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left Column: Priority Strip + Form */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.14, ease: materialEasing }}
            className="lg:col-span-7"
          >
            {/* Priority Support Banner */}
            <div className="mb-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#D2E3FC] bg-[#E8F0FE]/80 px-5 py-3.5 text-[#1967D2] sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <ShieldCheck size={20} className="shrink-0" aria-hidden="true" />
                <span className="text-[13.5px] font-medium">
                  Already using Aptro? Sign in for direct workspace support.
                </span>
              </div>
              <Link
                href="/login"
                className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-white px-3.5 py-1.5 text-[13px] font-semibold text-[#1A73E8] shadow-2xs transition-colors hover:bg-[#F8FAFC] sm:self-auto"
              >
                <span>Sign in</span>
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-[28px] border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-8">
              {/* Interactive Mode Toggle */}
              <div
                role="tablist"
                aria-label="Contact request type"
                className="mb-7 grid grid-cols-2 gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-1.5"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "demo"}
                  onClick={() => handleModeSwitch("demo")}
                  className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition-all ${
                    mode === "demo"
                      ? "bg-[#1A73E8] text-white shadow-[0_6px_16px_-4px_rgba(26,115,232,0.45)]"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  <Video size={16} aria-hidden="true" />
                  <span>Book a Live Demo</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === "support"}
                  onClick={() => handleModeSwitch("support")}
                  className={`flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[13.5px] font-semibold transition-all ${
                    mode === "support"
                      ? "bg-[#1A73E8] text-white shadow-[0_6px_16px_-4px_rgba(26,115,232,0.45)]"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  <MessageSquare size={16} aria-hidden="true" />
                  <span>Send a Message</span>
                </button>
              </div>

              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, scale: 0.98 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? undefined
                        : { opacity: 0, scale: 0.98 }
                    }
                    transition={{ duration: 0.3, ease: materialEasing }}
                    className="flex flex-col items-center justify-center py-10 text-center"
                  >
                    <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F4EA] text-[#16A34A]">
                      <CheckCircle2
                        size={32}
                        strokeWidth={2}
                        aria-hidden="true"
                      />
                    </div>
                    <h2 className="mb-2.5 text-2xl font-semibold text-[#0F172A]">
                      {submittedMode === "demo"
                        ? "Demo request confirmed"
                        : "Message sent"}
                    </h2>
                    <p className="mb-8 max-w-md text-[15px] leading-relaxed text-[#475569]">
                      {submittedMode === "demo"
                        ? "Our product specialist will reach out via WhatsApp or email shortly with your meeting link and confirmed time slot."
                        : "Thanks for contacting Aptro. Our team will review your message and reply within 24 hours."}
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubmitted(false)}
                      className="rounded-full border border-[#CBD5E1] bg-white px-6 py-2.5 text-[14px] font-semibold text-[#0F172A] transition-colors hover:border-[#1A73E8] hover:bg-[#F8FAFC] hover:text-[#1A73E8]"
                    >
                      {submittedMode === "demo"
                        ? "Schedule another demo"
                        : "Send another message"}
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key={mode}
                    onSubmit={handleSubmit}
                    initial={prefersReducedMotion ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5"
                  >
                    {errorMessage && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-[14px] font-medium text-[#B91C1C]"
                      >
                        <AlertCircle
                          size={20}
                          className="mt-0.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormInput
                        label="First name"
                        name="firstName"
                        type="text"
                        autoComplete="given-name"
                        placeholder="Rajesh"
                        value={formData.firstName}
                        onChange={handleChange}
                        required
                      />
                      <FormInput
                        label="Last name"
                        name="lastName"
                        type="text"
                        autoComplete="family-name"
                        placeholder="Patel"
                        value={formData.lastName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <FormInput
                        label="Work or business email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@business.in"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                      <FormInput
                        label={
                          mode === "demo"
                            ? "Phone / WhatsApp number"
                            : "Phone / WhatsApp (optional)"
                        }
                        name="phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+91 98250 00000"
                        value={formData.phone}
                        onChange={handleChange}
                        required={mode === "demo"}
                      />
                    </div>

                    {mode === "demo" ? (
                      <>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <FormInput
                            label="Shop / Business name"
                            name="businessName"
                            type="text"
                            autoComplete="organization"
                            placeholder="Shreeji Traders"
                            value={formData.businessName}
                            onChange={handleChange}
                            required
                          />
                          <SelectField
                            label="Business category"
                            name="businessType"
                            value={formData.businessType}
                            onChange={handleChange}
                            options={BUSINESS_TYPES.map((b) => ({
                              value: b,
                              label: b,
                            }))}
                          />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <FormInput
                            label="Preferred date"
                            name="preferredDate"
                            type="date"
                            placeholder=""
                            value={formData.preferredDate}
                            onChange={handleChange}
                            required
                          />
                          <SelectField
                            label="Preferred time slot (IST)"
                            name="preferredSlot"
                            value={formData.preferredSlot}
                            onChange={handleChange}
                            options={DEMO_SLOTS.map((s) => ({
                              value: s,
                              label: s,
                            }))}
                          />
                        </div>
                      </>
                    ) : (
                      <SelectField
                        label="Topic"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        options={[
                          {
                            value: "General Inquiry",
                            label: "General Inquiry",
                          },
                          {
                            value: "Sales & Pricing",
                            label: "Sales & Pricing",
                          },
                          {
                            value: "Technical Support",
                            label: "Technical Support",
                          },
                          { value: "Partnership", label: "Partnership" },
                        ]}
                      />
                    )}

                    <MessageField
                      label={
                        mode === "demo"
                          ? "What would you like to see in the demo? (optional)"
                          : "Message"
                      }
                      name="message"
                      value={formData.message}
                      placeholder={
                        SUBJECT_PLACEHOLDERS[formData.subject] ??
                        "Please share the details of your request..."
                      }
                      onChange={handleChange}
                      required={mode === "support"}
                    />

                    <div className="flex flex-col-reverse items-stretch justify-between gap-4 border-t border-[#F1F5F9] pt-5 sm:flex-row sm:items-center">
                      <p className="text-[12.5px] leading-relaxed text-[#64748B]">
                        By submitting, you agree to Aptro&apos;s{" "}
                        <Link
                          href="/privacy"
                          className="font-semibold text-[#1A73E8] hover:underline"
                        >
                          Privacy Policy
                        </Link>
                        .
                      </p>

                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-7 py-3.5 text-[14px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(26,115,232,0.5)] transition-all hover:bg-[#1557B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#E2E8F0] disabled:text-[#94A3B8]"
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2
                              size={17}
                              className="animate-spin"
                              aria-hidden="true"
                            />
                            <span>
                              {mode === "demo"
                                ? "Booking Demo..."
                                : "Sending..."}
                            </span>
                          </>
                        ) : mode === "demo" ? (
                          <>
                            <Calendar size={16} aria-hidden="true" />
                            <span>Confirm Free Demo</span>
                          </>
                        ) : (
                          <>
                            <Send size={16} aria-hidden="true" />
                            <span>Send Message</span>
                          </>
                        )}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Right Column: Demo Guide + Self-Serve Links */}
          <motion.aside
            aria-label="Demo overview and helpful links"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.2, ease: materialEasing }}
            className="space-y-6 lg:col-span-5"
          >
            {/* Walkthrough Checklist Card */}
            <div className="rounded-[28px] border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3 py-1 text-[12px] font-semibold text-[#1967D2]">
                <Sparkles size={13} aria-hidden="true" />
                <span>1-on-1 Live Walkthrough</span>
              </span>
              <h2 className="mt-3.5 text-[20px] font-semibold tracking-tight text-[#0F172A]">
                What we&apos;ll cover in 15 minutes
              </h2>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[#475569]">
                Tailored to your shop, wholesale warehouse, or agency workflow.
              </p>

              <ul className="m-0 mt-6 list-none space-y-5 p-0">
                {DEMO_HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
                  <li key={title} className="flex items-start gap-3.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FE] text-[#1A73E8]">
                      <Icon size={18} aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="text-[14.5px] font-semibold text-[#0F172A]">
                        {title}
                      </h3>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-[#64748B]">
                        {desc}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 text-[13px] text-[#334155]">
                <p className="font-semibold text-[#0F172A]">
                  Available in English, हिन्दी &amp; ગુજરાતી
                </p>
                <p className="mt-1 text-[12.5px] text-[#64748B]">
                  Includes onboarding guidance for your item catalog, customer
                  balances, and GSTIN setup.
                </p>
              </div>
            </div>

            {/* Instant Self-Serve Resources */}
            <div className="rounded-[28px] border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-7">
              <h2 className="text-[17px] font-semibold text-[#0F172A]">
                Explore Aptro right now
              </h2>
              <div className="mt-4 space-y-2.5">
                <Link
                  href="/free-gst-invoice-generator"
                  className="group flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-3.5 transition-colors hover:border-[#93C5FD] hover:bg-[#E8F0FE]/50"
                >
                  <div className="flex items-center gap-3">
                    <Receipt
                      size={18}
                      className="text-[#1A73E8]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[13.5px] font-semibold text-[#0F172A]">
                        Free GST Invoice Generator
                      </p>
                      <p className="text-[12px] text-[#64748B]">
                        Create &amp; print a GST invoice online
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-[#64748B] transition-transform group-hover:translate-x-1 group-hover:text-[#1A73E8]"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/download"
                  className="group flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-3.5 transition-colors hover:border-[#93C5FD] hover:bg-[#E8F0FE]/50"
                >
                  <div className="flex items-center gap-3">
                    <Smartphone
                      size={18}
                      className="text-[#1A73E8]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[13.5px] font-semibold text-[#0F172A]">
                        Download Aptro App
                      </p>
                      <p className="text-[12px] text-[#64748B]">
                        Get started on mobile &amp; web in minutes
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-[#64748B] transition-transform group-hover:translate-x-1 group-hover:text-[#1A73E8]"
                    aria-hidden="true"
                  />
                </Link>

                <Link
                  href="/pricing"
                  className="group flex items-center justify-between rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-3.5 transition-colors hover:border-[#93C5FD] hover:bg-[#E8F0FE]/50"
                >
                  <div className="flex items-center gap-3">
                    <ShieldCheck
                      size={18}
                      className="text-[#1A73E8]"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-[13.5px] font-semibold text-[#0F172A]">
                        Compare Plans &amp; Pricing
                      </p>
                      <p className="text-[12px] text-[#64748B]">
                        View plans for shops, wholesalers &amp; solo pros
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    size={16}
                    className="text-[#64748B] transition-transform group-hover:translate-x-1 group-hover:text-[#1A73E8]"
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </main>
  );
}

interface FormInputProps {
  label: string;
  type: string;
  name: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  autoComplete?: string;
}

function FormInput({
  label,
  type,
  name,
  placeholder,
  value,
  onChange,
  required,
  autoComplete,
}: FormInputProps) {
  const id = useId();

  return (
    <div className="w-full space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[13.5px] font-medium text-[#1E293B]"
      >
        {label}
        {required && <span className="ml-0.5 text-[#DC2626]">*</span>}
      </label>
      <input
        id={id}
        type={type}
        name={name}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-[15px] text-[#0F172A] transition-colors placeholder:text-[#94A3B8] hover:border-[#94A3B8] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20"
      />
    </div>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

function SelectField({
  label,
  name,
  value,
  onChange,
  options,
}: {
  label: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  options: SelectOption[];
}) {
  const id = useId();

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-[13.5px] font-medium text-[#1E293B]"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          className="w-full cursor-pointer appearance-none rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 pr-10 text-[15px] text-[#0F172A] transition-colors hover:border-[#94A3B8] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20"
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={18}
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
        />
      </div>
    </div>
  );
}

function MessageField({
  label,
  name,
  value,
  placeholder,
  onChange,
  required,
}: {
  label: string;
  name: string;
  value: string;
  placeholder: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  required?: boolean;
}) {
  const id = useId();

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block text-[13.5px] font-medium text-[#1E293B]"
        >
          {label}
          {required && <span className="ml-0.5 text-[#DC2626]">*</span>}
        </label>
        <span className="text-[12px] text-[#64748B]">{value.length} chars</span>
      </div>
      <textarea
        id={id}
        name={name}
        rows={4}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        required={required}
        className="w-full resize-none rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 text-[15px] leading-relaxed text-[#0F172A] transition-colors placeholder:text-[#94A3B8] hover:border-[#94A3B8] focus:border-[#1A73E8] focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/20"
      />
    </div>
  );
}