"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CheckCircle,
  ChevronDown,
  Clock,
  Copy,
  GraduationCap,
  Lock,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";

/* ───────────── Content ───────────── */

const PLANS = [
  {
    id: "standard",
    name: "Standard Affiliate",
    price: 99,
    activation: 50,
    recurring: 10,
    popular: false,
  },
  {
    id: "pro",
    name: "Pro Partner",
    price: 199,
    activation: 100,
    recurring: 20,
    popular: true,
  },
  {
    id: "max",
    name: "Max Agency",
    price: 249,
    activation: 150,
    recurring: 50,
    popular: false,
  },
] as const;

type PlanId = (typeof PLANS)[number]["id"];

const MAX_ACTIVATION = Math.max(...PLANS.map((p) => p.activation));
const MAX_RECURRING = Math.max(...PLANS.map((p) => p.recurring));

const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);

const STATS = [
  { value: "₹0", label: "Joining fee" },
  { value: `Up to ${inr(MAX_ACTIVATION)}`, label: "Per shop at activation" },
  { value: `Up to ${inr(MAX_RECURRING)}`, label: "Per shop on each renewal" },
  { value: "3 min", label: "To apply online" },
];

const BENEFITS = [
  {
    icon: Wallet,
    title: "Zero joining fee",
    text: "You never pay to join. You earn commission when a shop you referred subscribes to an Aptro plan.",
  },
  {
    icon: Clock,
    title: "Part-time schedule around classes",
    text: "No compulsory targets and no fixed shifts. Introduce shops on weekends, holidays, or between lectures.",
  },
  {
    icon: Briefcase,
    title: "Real-world B2B sales experience",
    text: "Build practical communication, pitching, and follow-up skills with real shop owners and wholesalers.",
  },
  {
    icon: GraduationCap,
    title: "Training & pitch kit included",
    text: "Learn how Aptro handles GST billing, inventory, staff attendance, and digital khata before you pitch.",
  },
];

const PRODUCT_POINTS = [
  "GST and non-GST invoicing in seconds",
  "Live inventory & low-stock alerts",
  "Digital khata with WhatsApp payment reminders",
  "Staff attendance and payroll records",
];

const STEPS = [
  {
    step: "01",
    title: "Apply in 3 minutes",
    text: "Fill in your basic, college, and payout details to get a temporary Partner ID immediately.",
  },
  {
    step: "02",
    title: "Get approved & trained",
    text: "We verify your student details and email your official Partner ID along with pitch material.",
  },
  {
    step: "03",
    title: "Introduce Aptro to shops",
    text: "Show local retailers and wholesalers how Aptro simplifies daily billing and stock.",
  },
  {
    step: "04",
    title: "Receive payouts",
    text: "Commission is credited directly to your bank account or UPI once the shop's payment is verified.",
  },
];

const FAQS = [
  {
    q: "What is the Aptro student partner program?",
    a: "It is a free affiliate program where students introduce local shops to the Aptro Business App and earn a commission when a shop buys a plan and on every renewal.",
  },
  {
    q: "Can I earn money online as a college student with Aptro?",
    a: "Yes. You refer shops using your phone and earn commission on the shops that buy a plan. There is no fixed salary and no income is guaranteed.",
  },
  {
    q: "Is there any registration fee for the student partner program?",
    a: "No. Joining the Aptro student partner program is completely free, with no hidden charges.",
  },
  {
    q: "What will I be introducing to shop owners?",
    a: "The Aptro Business App: GST billing, inventory, staff attendance, and digital khata for retailers, wholesalers, and small shops. Training and pitch material are provided.",
  },
  {
    q: "Do I need prior sales experience?",
    a: "No. We explain the product and how to demonstrate it simply, so you can start as a beginner.",
  },
  {
    q: "Is there a monthly target?",
    a: "No compulsory targets. You work on your own schedule and earn based on the shops that actually activate a paid plan.",
  },
  {
    q: "How much can I earn?",
    a: "Earnings depend on how many shops you refer and which plan they choose. Use the interactive earnings estimator on this page for examples, noting that results are not guaranteed.",
  },
  {
    q: "How and when do I get paid?",
    a: "Commission is credited after the merchant's payment is verified and sent directly to your bank account or UPI ID.",
  },
  {
    q: "Who can apply?",
    a: "Students with a valid college or university student ID and an active bank account or UPI ID for payouts.",
  },
  {
    q: "What happens after I submit the form?",
    a: "You get a temporary ID immediately. After our team reviews your application, you will receive an email with your final Partner ID.",
  },
];

/* ───────────── Form config ───────────── */

type Name =
  | "fullName"
  | "mobile"
  | "email"
  | "dob"
  | "gender"
  | "address"
  | "college"
  | "course"
  | "studentId"
  | "accHolder"
  | "bankName"
  | "accNum"
  | "ifsc"
  | "upi";
type Form = Record<Name, string>;

interface FieldDef {
  name: Name;
  label: string;
  type?: "text" | "tel" | "email" | "date" | "select" | "textarea";
  autoComplete?: string;
  inputMode?: "numeric" | "text" | "tel";
  hint?: string;
  optional?: boolean;
  half?: boolean;
  validate?: (v: string) => string;
}

const digits = (v: string) => v.replace(/\D/g, "");
const required = (label: string) => (v: string) =>
  v.trim() ? "" : `Enter your ${label.toLowerCase()}`;

const STEP_DEFS: { title: string; subtitle: string; fields: FieldDef[] }[] = [
  {
    title: "Personal details",
    subtitle: "Tell us who you are and how we can reach you.",
    fields: [
      {
        name: "fullName",
        label: "Full name",
        autoComplete: "name",
        validate: required("full name"),
      },
      {
        name: "mobile",
        label: "Mobile number",
        type: "tel",
        autoComplete: "tel-national",
        inputMode: "numeric",
        hint: "10-digit WhatsApp/calling number",
        half: true,
        validate: (v) =>
          /^[6-9]\d{9}$/.test(digits(v).slice(-10))
            ? ""
            : "Enter a valid 10-digit mobile number",
      },
      {
        name: "email",
        label: "Email address",
        type: "email",
        autoComplete: "email",
        half: true,
        hint: "Your final Partner ID will be emailed here",
        validate: (v) =>
          /^\S+@\S+\.\S+$/.test(v.trim()) ? "" : "Enter a valid email address",
      },
      {
        name: "dob",
        label: "Date of birth",
        type: "date",
        autoComplete: "bday",
        half: true,
        validate: (v) => {
          if (!v) return "Select your date of birth";
          return new Date(v) > new Date()
            ? "Date of birth cannot be in the future"
            : "";
        },
      },
      {
        name: "gender",
        label: "Gender",
        type: "select",
        half: true,
        validate: (v) => (v ? "" : "Select an option"),
      },
      {
        name: "address",
        label: "Full address",
        type: "textarea",
        autoComplete: "street-address",
        validate: required("address"),
      },
    ],
  },
  {
    title: "College details",
    subtitle: "Verify your current student status.",
    fields: [
      {
        name: "college",
        label: "College or university name",
        validate: required("college name"),
      },
      {
        name: "course",
        label: "Course and department",
        half: true,
        hint: "For example: B.Com, Commerce",
        validate: required("course"),
      },
      {
        name: "studentId",
        label: "Student ID number",
        half: true,
        validate: required("student ID"),
      },
    ],
  },
  {
    title: "Payout details",
    subtitle: "Where should we send your earned commissions?",
    fields: [
      {
        name: "accHolder",
        label: "Account holder name",
        validate: required("account holder name"),
      },
      {
        name: "bankName",
        label: "Bank name",
        half: true,
        validate: required("bank name"),
      },
      {
        name: "accNum",
        label: "Account number",
        inputMode: "numeric",
        half: true,
        validate: (v) =>
          /^\d{9,18}$/.test(v.trim())
            ? ""
            : "Account number should be 9 to 18 digits",
      },
      {
        name: "ifsc",
        label: "IFSC code",
        half: true,
        hint: "11 characters, e.g. SBIN0001234",
        validate: (v) =>
          /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.trim().toUpperCase())
            ? ""
            : "Enter a valid 11-character IFSC code",
      },
      {
        name: "upi",
        label: "UPI ID",
        half: true,
        optional: true,
        hint: "Optional, e.g. name@bank",
        validate: (v) =>
          !v.trim() || /^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(v.trim())
            ? ""
            : "Enter a valid UPI ID",
      },
    ],
  },
];

const EMPTY: Form = {
  fullName: "",
  mobile: "",
  email: "",
  dob: "",
  gender: "",
  address: "",
  college: "",
  course: "",
  studentId: "",
  accHolder: "",
  bankName: "",
  accNum: "",
  ifsc: "",
  upi: "",
};

const SENSITIVE: Name[] = ["accHolder", "bankName", "accNum", "ifsc", "upi"];
const DRAFT_KEY = "aptro-partner-draft";

const inputCls = (err: boolean) =>
  `w-full rounded-xl border bg-white px-4 py-3 text-[15px] text-[#0F172A] transition-colors focus:outline-none focus:ring-2 disabled:bg-[#F1F5F9] ${
    err
      ? "border-[#DC2626] focus:ring-[#DC2626]/25"
      : "border-[#CBD5E1] focus:border-[#1A73E8] focus:ring-[#1A73E8]/25"
  }`;

function Field({
  def,
  value,
  error,
  disabled,
  onChange,
}: {
  def: FieldDef;
  value: string;
  error?: string;
  disabled: boolean;
  onChange: (name: Name, v: string) => void;
}) {
  const id = def.name;
  const describedBy = error ? `${id}-err` : def.hint ? `${id}-hint` : undefined;
  const common = {
    id,
    name: id,
    value,
    disabled,
    "aria-invalid": !!error,
    "aria-describedby": describedBy,
    autoComplete: def.autoComplete,
    className: inputCls(!!error),
  };

  return (
    <div className={def.half ? "" : "md:col-span-2"}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-[14px] font-medium text-[#1E293B]"
      >
        {def.label}
        {def.optional && (
          <span className="ml-1.5 font-normal text-[#64748B]">(optional)</span>
        )}
      </label>

      {def.type === "select" ? (
        <select
          {...common}
          onChange={(e) => onChange(def.name, e.target.value)}
        >
          <option value="" disabled>
            Select gender
          </option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other / prefer not to say</option>
        </select>
      ) : def.type === "textarea" ? (
        <textarea
          {...common}
          rows={3}
          onChange={(e) => onChange(def.name, e.target.value)}
          className={`${inputCls(!!error)} resize-none`}
        />
      ) : (
        <input
          {...common}
          type={def.type ?? "text"}
          inputMode={def.inputMode}
          autoCapitalize={def.name === "ifsc" ? "characters" : undefined}
          max={
            def.type === "date"
              ? new Date().toISOString().split("T")[0]
              : undefined
          }
          onChange={(e) =>
            onChange(
              def.name,
              def.name === "ifsc"
                ? e.target.value.toUpperCase()
                : e.target.value
            )
          }
        />
      )}

      {error ? (
        <p id={`${id}-err`} className="mt-1.5 text-[13px] font-medium text-[#DC2626]">
          {error}
        </p>
      ) : def.hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-[13px] text-[#64748B]">
          {def.hint}
        </p>
      ) : null}
    </div>
  );
}

/* ───────────── Interactive Earnings Estimator ───────────── */

function Estimator({
  planId,
  onSelectPlan,
}: {
  planId: PlanId;
  onSelectPlan: (id: PlanId) => void;
}) {
  const [shops, setShops] = useState(5);
  const plan = PLANS.find((p) => p.id === planId)!;

  return (
    <div className="rounded-[28px] border border-[#E2E8F0] bg-white p-6 shadow-[0_14px_36px_-12px_rgba(26,115,232,0.12)] sm:p-8">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[20px] font-semibold text-[#0F172A]">
          Earnings estimator
        </h3>
        <span className="rounded-full bg-[#E8F0FE] px-2.5 py-0.5 text-[11.5px] font-semibold text-[#1967D2]">
          Interactive
        </span>
      </div>
      <p className="mt-1 text-[14px] text-[#475569]">
        Select a merchant plan and number of shops to estimate payouts.
      </p>

      <div
        role="group"
        aria-label="Plan the shop buys"
        className="mt-5 flex flex-wrap gap-2"
      >
        {PLANS.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={p.id === planId}
            onClick={() => onSelectPlan(p.id)}
            className={`rounded-full border px-4 py-2 text-[13.5px] font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
              p.id === planId
                ? "border-[#1A73E8] bg-[#E8F0FE] text-[#1967D2] shadow-2xs"
                : "border-[#CBD5E1] bg-white text-[#475569] hover:border-[#94A3B8] hover:text-[#0F172A]"
            }`}
          >
            {inr(p.price)} plan
          </button>
        ))}
      </div>

      <div className="mt-6">
        <div className="flex items-baseline justify-between">
          <label
            htmlFor="shops"
            className="text-[14px] font-semibold text-[#1E293B]"
          >
            Shops you refer
          </label>
          <output
            htmlFor="shops"
            className="rounded-lg bg-[#F1F5F9] px-2.5 py-0.5 text-[18px] font-bold text-[#0F172A]"
          >
            {shops} {shops === 1 ? "shop" : "shops"}
          </output>
        </div>

        <input
          id="shops"
          type="range"
          min={1}
          max={30}
          value={shops}
          onChange={(e) => setShops(Number(e.target.value))}
          className="mt-3 w-full cursor-pointer accent-[#1A73E8]"
        />

        {/* Quick preset buttons */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          {[1, 5, 10, 20, 30].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setShops(preset)}
              className={`rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                shops === preset
                  ? "bg-[#1A73E8] text-white"
                  : "bg-[#F8FAFC] text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      <dl
        className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4"
        aria-live="polite"
      >
        <div>
          <dt className="text-[12.5px] font-medium text-[#475569]">
            One-time activation
          </dt>
          <dd className="mt-1 text-2xl font-bold tracking-tight text-[#0F172A] sm:text-3xl">
            {inr(plan.activation * shops)}
          </dd>
        </div>
        <div className="border-l border-[#E2E8F0] pl-4">
          <dt className="text-[12.5px] font-medium text-[#475569]">
            Each renewal cycle
          </dt>
          <dd className="mt-1 text-2xl font-bold tracking-tight text-[#1A73E8] sm:text-3xl">
            {inr(plan.recurring * shops)}
          </dd>
        </div>
      </dl>

      <p className="mt-4 text-[12px] leading-relaxed text-[#64748B]">
        Illustration only, based on the commission schedule. Actual payouts
        depend on verified shop activations and renewals.
      </p>
    </div>
  );
}

/* ───────────── Page ───────────── */

export default function JoinPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [selectedPlanId, setSelectedPlanId] = useState<PlanId>("pro");
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({});
  const [agreed, setAgreed] = useState(false);
  const [agreeError, setAgreeError] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [tempId, setTempId] = useState("");
  const [copied, setCopied] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const applyRef = useRef<HTMLElement>(null);
  const attribution = useRef<Record<string, string>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) setForm((f) => ({ ...f, ...JSON.parse(raw) }));
    } catch {}
    const q = new URLSearchParams(window.location.search);
    ["ref", "utm_source", "utm_medium", "utm_campaign"].forEach((k) => {
      const v = q.get(k);
      if (v) attribution.current[k] = v.slice(0, 100);
    });
  }, []);

  useEffect(() => {
    try {
      const safe = Object.fromEntries(
        Object.entries(form).filter(([k]) => !SENSITIVE.includes(k as Name))
      );
      localStorage.setItem(DRAFT_KEY, JSON.stringify(safe));
    } catch {}
  }, [form]);

  useEffect(() => {
    const el = applyRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => setFormVisible(e.isIntersecting),
      { threshold: 0.1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (step > 0) headingRef.current?.focus();
  }, [step]);

  const onChange = (name: Name, value: string) => {
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((e) => ({ ...e, [name]: "" }));
  };

  const validateStep = (i: number) => {
    const next: Partial<Record<Name, string>> = {};
    STEP_DEFS[i].fields.forEach((f) => {
      const msg = f.validate?.(form[f.name]) ?? "";
      if (msg) next[f.name] = msg;
    });
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(Object.keys(next)[0])?.focus();
      return false;
    }
    return true;
  };

  const submit = async () => {
    setStatus("loading");
    setErrorMessage("");
    const payload = {
      ...form,
      fullName: form.fullName.trim(),
      mobile: digits(form.mobile).slice(-10),
      email: form.email.trim().toLowerCase(),
      ifsc: form.ifsc.trim().toUpperCase(),
      upi: form.upi.trim(),
      ...attribution.current,
    };
    try {
      const res = await fetch("/api/partner", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok)
        throw new Error(
          data.error || "Something went wrong. Please try again."
        );
      setTempId(data.tempId);
      setStatus("success");
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {}
    } catch (e: any) {
      setStatus("error");
      setErrorMessage(
        e?.message?.includes("fetch")
          ? "We could not reach the server. Check your connection and try again."
          : e?.message || "Something went wrong."
      );
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    if (!validateStep(step)) return;
    if (step < STEP_DEFS.length - 1) return setStep(step + 1);
    if (!agreed) {
      setAgreeError(true);
      return;
    }
    submit();
  };

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(tempId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const shareHref = useMemo(() => {
    const url =
      typeof window !== "undefined"
        ? `${window.location.origin}/join`
        : "/join";
    return `https://wa.me/?text=${encodeURIComponent(
      `Students can earn by introducing Aptro billing software to local shops. No joining fee: ${url}`
    )}`;
  }, []);

  const jsonLd = useMemo(
    () => ({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          name: "Aptro Student Partner Program",
          url: "https://aptro.vercel.app/join",
          description:
            "Free student affiliate program. Refer shops to the Aptro GST billing app and earn commission on activation and renewals.",
          isPartOf: {
            "@type": "WebSite",
            name: "Aptro",
            url: "https://aptro.vercel.app",
          },
        },
        {
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
    }),
    []
  );

  const def = STEP_DEFS[step];
  const isLast = step === STEP_DEFS.length - 1;
  const loading = status === "loading";

  return (
    <main className="min-h-screen scroll-smooth bg-white pt-16 text-[#0F172A] selection:bg-[#D3E3FD] lg:pt-[72px]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* ───── Hero ───── */}
      <header className="relative overflow-hidden bg-gradient-to-b from-[#EFF6FF] via-[#FAFBFD] to-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-[440px] w-[440px] rounded-full bg-[#1A73E8]/10 blur-3xl"
        />
        <div className="relative mx-auto grid max-w-[1280px] items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:pt-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-white px-4 py-1.5 text-[13px] font-medium text-[#1967D2] shadow-2xs">
              <GraduationCap size={16} aria-hidden="true" />
              Aptro Student Partner Program
            </span>

            <h1 className="mt-6 text-4xl font-semibold leading-[1.12] tracking-[-0.025em] text-[#0F172A] sm:text-5xl lg:text-[54px]">
              Earn money as a student by{" "}
              <span className="bg-gradient-to-r from-[#1A73E8] to-[#0D9488] bg-clip-text text-transparent">
                referring shops to Aptro
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-[16.5px] leading-[1.68] text-[#475569]">
              A free affiliate program for college students in India. Introduce
              local shops to the{" "}
              <Link
                href="/features"
                className="font-semibold text-[#1A73E8] hover:underline"
              >
                Aptro GST billing app
              </Link>
              , earn commission when a shop activates a plan, and earn again on
              every renewal. Work from your phone around your classes.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#apply"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-8 py-3.5 text-[15px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(26,115,232,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#1557B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
              >
                Apply to become a partner
                <ArrowRight size={18} aria-hidden="true" />
              </a>
              <a
                href="#earnings"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-7 py-3.5 text-[15px] font-semibold text-[#0F172A] transition-colors hover:border-[#1A73E8] hover:text-[#1A73E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
              >
                Estimate your earnings
                <ArrowRight
                  size={17}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-1"
                />
              </a>
            </div>

            <ul className="m-0 mt-8 flex list-none flex-wrap gap-x-6 gap-y-2.5 p-0 text-[14px] font-medium text-[#334155]">
              {[
                "No joining fee",
                "No monthly targets",
                "Direct bank or UPI payout",
              ].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <BadgeCheck
                    size={18}
                    className="text-[#16A34A]"
                    aria-hidden="true"
                  />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* Product visual */}
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-[#E2E8F0] bg-white p-2 shadow-[0_20px_50px_-15px_rgba(26,115,232,0.16)]">
              <div className="relative h-full w-full overflow-hidden rounded-[22px] bg-[#FAFBFD]">
                <Image
                  src="/img/join-hero.png"
                  alt="Aptro GST billing and inventory management app that student partners introduce to shops"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-contain"
                />
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white/95 p-4 shadow-[0_14px_32px_-8px_rgba(15,23,42,0.14)] backdrop-blur-md sm:flex">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6F4EA] text-[#16A34A]">
                <Wallet size={20} aria-hidden="true" />
              </span>
              <div>
                <p className="text-[13px] font-semibold text-[#0F172A]">
                  Recurring renewal payouts
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Earn every time your referred shop renews
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="relative mx-auto max-w-[1280px] px-4 pb-12 sm:px-6 lg:px-8">
          <dl className="grid grid-cols-2 gap-4 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs md:grid-cols-4">
            {STATS.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl bg-[#FAFBFD] px-3 py-4 text-center"
              >
                <dd className="text-2xl font-bold tracking-tight text-[#1A73E8] sm:text-3xl">
                  {s.value}
                </dd>
                <dt className="mt-1 text-[13px] font-medium text-[#475569]">
                  {s.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </header>

      {/* ───── Product being introduced ───── */}
      <section
        aria-labelledby="product-heading"
        className="mx-auto grid max-w-[1160px] items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8"
      >
        <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] border border-[#E2E8F0] bg-[#FAFBFD] p-3 shadow-2xs">
          <div className="relative h-full w-full overflow-hidden rounded-2xl bg-white">
            <Image
              src="/img/partner-payout.png"
              alt="Aptro app showing GST invoicing, inventory, digital khata and staff attendance"
              fill
              sizes="(max-width: 1024px) 100vw, 520px"
              className="object-contain"
            />
          </div>
        </div>

        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-1 text-[12.5px] font-semibold text-[#1967D2]">
            <Store size={14} aria-hidden="true" /> What you will introduce
          </span>
          <h2
            id="product-heading"
            className="mt-4 text-3xl font-semibold tracking-[-0.02em] text-[#0F172A]"
          >
            A GST billing and inventory app that shop owners actually need
          </h2>
          <p className="mt-4 text-[16px] leading-[1.68] text-[#475569]">
            Retailers and wholesalers use Aptro to replace paper registers and
            disconnected spreadsheets. Every local shop already deals with GST
            bills, stock tracking, and pending customer credit—making it clear
            and practical to demonstrate. Explore{" "}
            <Link
              href="/features"
              className="font-semibold text-[#1A73E8] hover:underline"
            >
              core features
            </Link>{" "}
            and{" "}
            <Link
              href="/solutions"
              className="font-semibold text-[#1A73E8] hover:underline"
            >
              industry solutions
            </Link>
            .
          </p>
          <ul className="m-0 mt-6 list-none space-y-3 p-0">
            {PRODUCT_POINTS.map((p) => (
              <li
                key={p}
                className="flex items-start gap-3 text-[15px] font-medium text-[#1E293B]"
              >
                <CheckCircle
                  size={19}
                  className="mt-0.5 shrink-0 text-[#1A73E8]"
                  aria-hidden="true"
                />
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───── Commission & Interactive Estimator ───── */}
      <section
        id="earnings"
        aria-labelledby="commission-heading"
        className="scroll-mt-24 bg-[#FAFBFD] py-20"
      >
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-1 text-[12.5px] font-semibold text-[#1967D2]">
              <Sparkles size={13} aria-hidden="true" /> Dual Payout Model
            </span>
            <h2
              id="commission-heading"
              className="text-3xl font-semibold tracking-[-0.02em] text-[#0F172A]"
            >
              Aptro affiliate commission per shop
            </h2>
            <p className="mt-3 text-[16px] leading-relaxed text-[#475569]">
              Earn a one-time activation payout when a referred shop starts,
              plus a recurring commission every time that shop renews. Click any
              row to preview your earnings.
            </p>
          </div>

          <div className="mt-9 grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div className="overflow-x-auto rounded-[28px] border border-[#E2E8F0] bg-white shadow-2xs">
              <table className="w-full min-w-[520px] text-left text-[15px]">
                <caption className="sr-only">
                  Aptro partner commission by merchant plan
                </caption>
                <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[13px] font-semibold uppercase tracking-wider text-[#64748B]">
                  <tr>
                    <th scope="col" className="px-6 py-4">
                      Partner tier
                    </th>
                    <th scope="col" className="px-5 py-4">
                      Shop plan
                    </th>
                    <th scope="col" className="px-5 py-4">
                      At activation
                    </th>
                    <th scope="col" className="px-6 py-4">
                      Per renewal
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {PLANS.map((p) => {
                    const isSelected = p.id === selectedPlanId;
                    return (
                      <tr
                        key={p.id}
                        onClick={() => setSelectedPlanId(p.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? "bg-[#EFF6FF]/80"
                            : "hover:bg-[#FAFBFD]"
                        }`}
                      >
                        <th
                          scope="row"
                          className="px-6 py-5 font-semibold text-[#0F172A]"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span>{p.name}</span>
                            {p.popular && (
                              <span className="rounded-full bg-[#1A73E8] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                                Popular
                              </span>
                            )}
                          </div>
                        </th>
                        <td className="px-5 py-5 font-medium text-[#334155]">
                          {inr(p.price)}
                        </td>
                        <td className="px-5 py-5 font-semibold text-[#0F172A]">
                          {inr(p.activation)}
                        </td>
                        <td className="px-6 py-5 font-semibold text-[#1A73E8]">
                          {inr(p.recurring)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <Estimator
              planId={selectedPlanId}
              onSelectPlan={setSelectedPlanId}
            />
          </div>
        </div>
      </section>

      {/* ───── Benefits ───── */}
      <section
        aria-labelledby="benefits-heading"
        className="mx-auto max-w-[1160px] px-4 py-20 sm:px-6 lg:px-8"
      >
        <div className="max-w-2xl">
          <h2
            id="benefits-heading"
            className="text-3xl font-semibold tracking-[-0.02em] text-[#0F172A]"
          >
            Why students join the Aptro partner program
          </h2>
          <p className="mt-3 text-[16px] text-[#475569]">
            Designed to fit student schedules while building real-world B2B
            communication skills.
          </p>
        </div>

        <ul className="m-0 mt-10 grid list-none gap-6 p-0 sm:grid-cols-2">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="flex gap-4 rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#93C5FD] hover:shadow-md"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#E8F0FE] text-[#1A73E8]">
                <Icon size={22} aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-[17px] font-semibold text-[#0F172A]">
                  {title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-[1.6] text-[#475569]">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ───── Steps ───── */}
      <section aria-labelledby="steps-heading" className="bg-[#FAFBFD] py-20">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8">
          <h2
            id="steps-heading"
            className="text-3xl font-semibold tracking-[-0.02em] text-[#0F172A]"
          >
            How to start earning as a student partner
          </h2>

          <ol className="relative m-0 mt-10 grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-4">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-14 right-14 top-11 hidden h-[1.5px] bg-gradient-to-r from-[#BFDBFE] via-[#93C5FD] to-[#99F6E4] lg:block"
            />
            {STEPS.map((s) => (
              <li
                key={s.step}
                className="relative rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs"
              >
                <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1A73E8] text-[14px] font-bold text-white shadow-xs">
                  {s.step}
                </span>
                <h3 className="mt-5 text-[17px] font-semibold text-[#0F172A]">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-[14.5px] leading-[1.6] text-[#475569]">
                  {s.text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───── Multi-Step Application Form ───── */}
      <section
        id="apply"
        ref={applyRef}
        aria-labelledby="form-heading"
        className="mx-auto max-w-[780px] scroll-mt-24 px-4 py-20 sm:px-6"
      >
        <div className="text-center">
          <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-3.5 py-1 text-[12.5px] font-semibold text-[#1967D2]">
            <ShieldCheck size={14} aria-hidden="true" /> Free Registration
          </span>
          <h2
            id="form-heading"
            className="text-3xl font-semibold tracking-[-0.02em] text-[#0F172A]"
          >
            Apply to become an Aptro student partner
          </h2>
          <p className="mt-2.5 text-[16px] text-[#475569]">
            Three quick steps. Your progress saves automatically on this device
            (bank details are never stored locally).
          </p>
        </div>

        <div className="mt-8 rounded-[32px] border border-[#E2E8F0] bg-white p-6 shadow-[0_18px_45px_-15px_rgba(15,23,42,0.08)] sm:p-10">
          {status === "success" ? (
            <div className="text-center" role="status">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F4EA] text-[#16A34A]">
                <CheckCircle size={32} aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-2xl font-semibold text-[#0F172A]">
                Application received
              </h3>
              <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-[#475569]">
                We are reviewing your student details. You will receive an email
                with your official Partner ID once approved.
              </p>

              <div className="mx-auto mt-8 flex w-fit items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] py-3 pl-5 pr-3">
                <div className="text-left">
                  <p className="text-[12.5px] font-medium text-[#64748B]">
                    Your temporary ID
                  </p>
                  <p className="font-mono text-xl font-bold text-[#0F172A]">
                    {tempId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={copyId}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-[13px] font-semibold text-[#0F172A] transition-colors hover:border-[#1A73E8] hover:text-[#1A73E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                >
                  <Copy size={14} aria-hidden="true" />
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <p className="mt-4 text-[13.5px] text-[#64748B]">
                Save this ID for your records or if you contact support.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => router.push("/partner/dashboard")}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-7 py-3.5 text-[15px] font-semibold text-white shadow-sm hover:bg-[#1557B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
                >
                  Go to partner dashboard{" "}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                <a
                  href={shareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CBD5E1] px-7 py-3.5 text-[15px] font-semibold text-[#0F172A] hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
                >
                  <MessageCircle size={18} aria-hidden="true" /> Share with a
                  friend
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              {/* Progress Bar */}
              <div className="mb-6">
                <div className="mb-2 flex items-center justify-between text-[12.5px] font-semibold text-[#475569]">
                  <span>
                    Step {step + 1} of {STEP_DEFS.length}
                  </span>
                  <span>
                    {Math.round(((step + 1) / STEP_DEFS.length) * 100)}%
                    complete
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
                  <div
                    className="h-full rounded-full bg-[#1A73E8] transition-all duration-300"
                    style={{
                      width: `${((step + 1) / STEP_DEFS.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Step Pills */}
              <ol
                className="mb-8 flex items-center gap-2"
                aria-label="Application progress"
              >
                {STEP_DEFS.map((s, i) => (
                  <li
                    key={s.title}
                    className="flex flex-1 items-center gap-2"
                    aria-current={i === step ? "step" : undefined}
                  >
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                        i < step
                          ? "bg-[#16A34A] text-white"
                          : i === step
                          ? "bg-[#1A73E8] text-white"
                          : "bg-[#F1F5F9] text-[#64748B]"
                      }`}
                    >
                      {i < step ? "✓" : i + 1}
                    </span>
                    <span
                      className={`hidden text-[13.5px] sm:block ${
                        i === step
                          ? "font-semibold text-[#0F172A]"
                          : "text-[#64748B]"
                      }`}
                    >
                      {s.title}
                    </span>
                    {i < STEP_DEFS.length - 1 && (
                      <span
                        className="h-px flex-1 bg-[#E2E8F0]"
                        aria-hidden="true"
                      />
                    )}
                  </li>
                ))}
              </ol>

              <div className="mb-6">
                <h3
                  ref={headingRef}
                  tabIndex={-1}
                  className="text-[21px] font-semibold text-[#0F172A] outline-none"
                >
                  {def.title}
                </h3>
                <p className="mt-1 text-[14px] text-[#64748B]">{def.subtitle}</p>
              </div>

              {status === "error" && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-[14px] font-medium text-[#B91C1C]"
                >
                  <AlertCircle
                    size={20}
                    className="mt-px shrink-0"
                    aria-hidden="true"
                  />
                  {errorMessage}
                </div>
              )}

              <div className="grid gap-5 md:grid-cols-2">
                {def.fields.map((f) => (
                  <Field
                    key={f.name}
                    def={f}
                    value={form[f.name]}
                    error={errors[f.name]}
                    disabled={loading}
                    onChange={onChange}
                  />
                ))}
              </div>

              {isLast && (
                <>
                  <div className="mt-6 flex items-center gap-2.5 rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] px-4 py-3 text-[13px] text-[#475569]">
                    <Lock
                      size={15}
                      className="shrink-0 text-[#1A73E8]"
                      aria-hidden="true"
                    />
                    <span>
                      Your bank and UPI details are encrypted in transit and
                      never saved in browser storage.
                    </span>
                  </div>

                  <div className="mt-6">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={agreed}
                        disabled={loading}
                        onChange={(e) => {
                          setAgreed(e.target.checked);
                          setAgreeError(false);
                        }}
                        aria-invalid={agreeError}
                        className="mt-1 h-4 w-4 rounded border-[#CBD5E1] text-[#1A73E8] focus:ring-[#1A73E8]"
                      />
                      <span className="text-[14px] leading-relaxed text-[#475569]">
                        I confirm the information is accurate. I understand this
                        is a performance-based affiliate partnership and agree
                        to follow Aptro&apos;s marketing guidelines, the{" "}
                        <Link
                          href="/terms"
                          className="font-semibold text-[#1A73E8] hover:underline"
                        >
                          terms
                        </Link>{" "}
                        and the{" "}
                        <Link
                          href="/privacy"
                          className="font-semibold text-[#1A73E8] hover:underline"
                        >
                          privacy policy
                        </Link>
                        .
                      </span>
                    </label>
                    {agreeError && (
                      <p className="mt-2 text-[13px] font-medium text-[#DC2626]">
                        Tick the box to submit your application
                      </p>
                    )}
                  </div>
                </>
              )}

              <div className="mt-9 flex items-center justify-between gap-4 border-t border-[#F1F5F9] pt-6">
                {step > 0 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step - 1)}
                    disabled={loading}
                    className="rounded-full border border-[#CBD5E1] px-6 py-3 text-[15px] font-semibold text-[#334155] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                  >
                    Back
                  </button>
                ) : (
                  <span />
                )}
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex min-w-[180px] items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-8 py-3.5 text-[15px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(26,115,232,0.5)] transition-all hover:bg-[#1557B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {loading ? (
                    <>
                      <svg
                        className="h-5 w-5 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                        />
                      </svg>
                      Submitting
                    </>
                  ) : isLast ? (
                    "Submit application"
                  ) : (
                    <>
                      Continue <ArrowRight size={17} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* ───── FAQ ───── */}
      <section
        aria-labelledby="faq-heading"
        className="mx-auto max-w-[800px] px-4 pb-24 pt-4 sm:px-6"
      >
        <h2
          id="faq-heading"
          className="text-center text-3xl font-semibold tracking-[-0.02em] text-[#0F172A]"
        >
          Student partner program FAQs
        </h2>
        <div className="mt-8 divide-y divide-[#E2E8F0] overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-2xs">
          {FAQS.map((f) => (
            <details key={f.q} className="group px-6 py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16.5px] font-semibold text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] [&::-webkit-details-marker]:hidden">
                <span>{f.q}</span>
                <ChevronDown
                  size={20}
                  className="shrink-0 text-[#475569] transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mt-3 max-w-[65ch] text-[15px] leading-[1.68] text-[#475569]">
                {f.a}
              </p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-center text-[13px] text-[#64748B]">
          Earnings are performance-based and depend on the shops you refer. No
          income is guaranteed.
        </p>
      </section>

      {/* ───── Final CTA ───── */}
      <section
        aria-labelledby="final-cta"
        className="mx-auto max-w-[1160px] px-4 pb-28 sm:px-6 lg:px-8"
      >
        <div className="relative isolate flex flex-col items-center overflow-hidden rounded-[32px] bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1A73E8] px-6 py-14 text-center text-white shadow-[0_24px_60px_-15px_rgba(26,115,232,0.32)] sm:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-[#38BDF8]/20 blur-3xl"
          />
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md">
            <Smartphone size={26} aria-hidden="true" />
          </span>
          <h2
            id="final-cta"
            className="mt-5 text-3xl font-semibold tracking-[-0.02em] sm:text-4xl"
          >
            Start earning with the Aptro student partner program
          </h2>
          <p className="mt-3 max-w-xl text-[16px] text-white/85">
            Free to join. No compulsory targets. Apply online in about three
            minutes.
          </p>
          <a
            href="#apply"
            className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-white px-8 py-3.5 text-[15px] font-semibold text-[#0F172A] shadow-lg transition-all hover:-translate-y-0.5 hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
          >
            Apply now{" "}
            <ArrowRight
              size={18}
              className="text-[#1A73E8]"
              aria-hidden="true"
            />
          </a>
        </div>
      </section>

      {/* Mobile sticky CTA, hidden while the form is visible */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-[#E2E8F0] bg-white/95 px-4 pt-3 shadow-[0_-8px_24px_-6px_rgba(15,23,42,0.08)] backdrop-blur-lg transition-transform duration-200 md:hidden ${
          formVisible || status === "success"
            ? "translate-y-full"
            : "translate-y-0"
        }`}
        style={{
          paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 12px)",
        }}
      >
        <a
          href="#apply"
          className="flex items-center justify-center gap-2 rounded-full bg-[#1A73E8] py-3.5 text-[15px] font-semibold text-white shadow-xs"
        >
          Apply to become a partner <ArrowRight size={17} aria-hidden="true" />
        </a>
      </div>
    </main>
  );
}