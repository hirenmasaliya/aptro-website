"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  AlertCircle,
  LayoutDashboard,
  ShieldCheck,
  Zap,
  Lock,
} from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "";
const LOGIN_ENDPOINT = `${API_BASE}/api/auth/login`;
const GOOGLE_ENDPOINT = `${API_BASE}/api/auth/google`;
const DEFAULT_REDIRECT = "/dashboard";

const GoogleIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
);

type Field = "email" | "password";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const FEATURES = [
  {
    icon: LayoutDashboard,
    title: "Create Bills & Track Stock Easily",
    text: "Make GST and regular bills in seconds. Your remaining item stock updates by itself—no manual counting.",
  },
  {
    icon: Zap,
    title: "Check Your Shop From Anywhere",
    text: "Whether you are at the shop counter or at home, view today’s sales, pending customer dues, and staff attendance.",
  },
  {
    icon: ShieldCheck,
    title: "Built to Replace Paper Registers",
    text: "Keep all your bills, customer khata, and salary records safe in one simple place instead of scattered notebooks.",
  },
];

/** Only allow same-site relative redirects (prevents open-redirect abuse). */
function getSafeRedirect() {
  if (typeof window === "undefined") return DEFAULT_REDIRECT;
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//")
    ? next
    : DEFAULT_REDIRECT;
}

export default function LoginPage() {
  const router = useRouter();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState<Record<Field, boolean>>({
    email: false,
    password: false,
  });

  const errors: Record<Field, string> = {
    email: !formData.email.trim()
      ? "Enter your email address."
      : !EMAIL_RE.test(formData.email.trim())
      ? "Enter a valid email, like name@company.com."
      : "",
    password: !formData.password ? "Enter your password." : "",
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (serverError) setServerError("");
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const field = e.target.name as Field;
    setTouched((p) => ({ ...p, [field]: true }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || isGoogleLoading) return;

    setTouched({ email: true, password: true });
    setServerError("");

    if (errors.email) {
      emailRef.current?.focus();
      return;
    }
    if (errors.password) {
      passwordRef.current?.focus();
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(LOGIN_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          rememberMe,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setServerError(
          data.error ||
            "Invalid email or password. Please check your details and try again."
        );
        setIsLoading(false);
        return;
      }

      if (data.idToken) {
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("aptro_token", data.idToken);
        if (data.uid) storage.setItem("aptro_uid", data.uid);
        router.push(getSafeRedirect());
        return;
      }

      setServerError("Login succeeded, but no session token was returned.");
      setIsLoading(false);
    } catch {
      setServerError(
        "Unable to connect to the server. Check your internet connection and try again."
      );
      setIsLoading(false);
    }
  };

  const handleGoogle = () => {
    if (isLoading || isGoogleLoading) return;
    setServerError("");
    setIsGoogleLoading(true);
    window.location.href = GOOGLE_ENDPOINT;
  };

  const busy = isLoading || isGoogleLoading;

  const inputClass = (field: Field) =>
    `h-11 w-full rounded-xl border bg-white px-3.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] outline-none transition-all focus:ring-2 disabled:cursor-not-allowed disabled:bg-[#F8FAFC] ${
      touched[field] && errors[field]
        ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
        : "border-[#CBD5E1] focus:border-[#1A73E8] focus:ring-[#1A73E8]/25"
    }`;

  const FieldError = ({ field }: { field: Field }) =>
    touched[field] && errors[field] ? (
      <p
        id={`${field}-error`}
        role="alert"
        className="mt-1.5 flex items-center gap-1.5 text-[12.5px] font-medium text-[#DC2626]"
      >
        <AlertCircle size={13} className="shrink-0" aria-hidden="true" />
        <span>{errors[field]}</span>
      </p>
    ) : null;

  return (
    <div className="flex min-h-dvh w-full bg-white text-[#0F172A] selection:bg-[#D3E3FD] selection:text-[#041E49]">
      {/* ============ LEFT: BRAND PANEL (desktop only) ============ */}
      <aside className="relative hidden w-[46%] max-w-[660px] flex-col justify-between overflow-hidden bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#1A73E8] p-10 text-white lg:flex xl:p-14">
        {/* Ambient glows & dot grid */}
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          <div
            className="absolute inset-0 opacity-15"
            style={{
              backgroundImage:
                "radial-gradient(#FFFFFF 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div className="absolute -left-[15%] -top-[20%] h-[70%] w-[70%] rounded-full bg-[#38BDF8] opacity-20 blur-[120px]" />
          <div className="absolute -bottom-[20%] -right-[20%] h-[65%] w-[65%] rounded-full bg-[#34D399] opacity-15 blur-[120px]" />
        </div>

        {/* Brand Logo */}
        <Link
          href="/"
          className="relative z-10 inline-flex w-fit items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white p-1.5 shadow-sm">
            <Image
              src="/aptro_logo.png"
              alt="Aptro Logo"
              width={28}
              height={28}
              className="object-contain"
              priority
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[21px] font-semibold tracking-tight">
              Aptro
            </span>
            <span className="rounded-md border border-white/20 bg-white/10 px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider text-white/90">
              Business App
            </span>
          </div>
        </Link>

        {/* Plain-Language Value Proposition */}
        <div className="relative z-10 my-auto py-8">
          <h1 className="max-w-md text-[34px] font-semibold leading-[1.15] tracking-[-0.02em] xl:text-[40px]">
            Run your daily business without the paperwork headache.
          </h1>
          <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-[#DBEAFE]">
            We built Aptro so shop owners, wholesalers, and freelancers can
            make bills, track stock, manage customer khata, and handle staff
            salaries—all from one easy app.
          </p>

          <ul className="mt-9 max-w-sm space-y-5 [@media(max-height:740px)]:hidden">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm">
                  <Icon className="text-[#BAE6FD]" size={19} aria-hidden="true" />
                </div>
                <div>
                  <p className="text-[14.5px] font-semibold text-white">
                    {title}
                  </p>
                  <p className="mt-0.5 text-[13px] leading-relaxed text-[#BFDBFE]">
                    {text}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom Trust Strip */}
        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-5 text-[13px] text-[#DBEAFE]">
          <span className="flex items-center gap-2">
            <CheckCircle2
              size={16}
              className="text-[#86EFAC]"
              aria-hidden="true"
            />
            <span>Simple enough for any shop, powerful as you grow</span>
          </span>
          <span className="inline-flex items-center gap-1 text-white/80">
            <Lock size={13} aria-hidden="true" /> 100% Safe Data
          </span>
        </div>
      </aside>

      {/* ============ RIGHT: LOGIN FORM ============ */}
      <main className="flex flex-1 flex-col justify-between px-5 py-4 sm:px-10">
        {/* Top Bar */}
        <header className="flex h-14 items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[13.5px] font-medium text-[#475569] transition-colors hover:bg-[#F8FAFC] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to website</span>
          </Link>

          <p className="text-[13.5px] text-[#475569]">
            New to Aptro?{" "}
            <Link
              href="/signup"
              className="font-semibold text-[#1A73E8] hover:text-[#1557B0] hover:underline"
            >
              Create account
            </Link>
          </p>
        </header>

        {/* Centered Form Card */}
        <div className="my-auto flex items-center justify-center py-6">
          <div className="w-full max-w-[400px]">
            {/* Mobile-only Brand Badge */}
            <div className="mb-5 flex items-center gap-2.5 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-2xs">
                <Image
                  src="/aptro_logo.png"
                  alt="Aptro Logo"
                  width={26}
                  height={26}
                  className="object-contain"
                />
              </div>
              <span className="text-[19px] font-semibold tracking-tight text-[#0F172A]">
                Aptro
              </span>
            </div>

            <div className="mb-6">
              <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-[#0F172A] sm:text-[28px]">
                Welcome back
              </h2>
              <p className="mt-1 text-[14.5px] text-[#475569]">
                Sign in to manage your bills, stock, and customer records.
              </p>
            </div>

            {/* Google OAuth Button */}
            <button
              type="button"
              onClick={handleGoogle}
              disabled={busy}
              className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#CBD5E1] bg-white text-[14px] font-semibold text-[#0F172A] shadow-2xs transition-all hover:border-[#94A3B8] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
            >
              {isGoogleLoading ? (
                <>
                  <Loader2
                    size={17}
                    className="animate-spin text-[#1A73E8]"
                    aria-hidden="true"
                  />
                  <span>Redirecting to Google…</span>
                </>
              ) : (
                <>
                  <GoogleIcon />
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#E2E8F0]" />
              <span className="text-[12px] font-medium text-[#64748B]">
                or sign in with email
              </span>
              <div className="h-px flex-1 bg-[#E2E8F0]" />
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {serverError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-3 text-[13px] font-medium text-[#B91C1C]"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{serverError}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-[13.5px] font-medium text-[#1E293B]"
                >
                  Email address
                </label>
                <input
                  ref={emailRef}
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="username"
                  autoFocus
                  disabled={busy}
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="name@company.com"
                  aria-invalid={touched.email && !!errors.email}
                  aria-describedby={
                    touched.email && errors.email ? "email-error" : undefined
                  }
                  className={inputClass("email")}
                />
                <FieldError field="email" />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className="block text-[13.5px] font-medium text-[#1E293B]"
                  >
                    Password
                  </label>
                  <Link
                    href="/forgot-password"
                    className="text-[13px] font-semibold text-[#1A73E8] hover:text-[#1557B0] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>

                <div className="relative">
                  <input
                    ref={passwordRef}
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    disabled={busy}
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Enter your password"
                    aria-invalid={touched.password && !!errors.password}
                    aria-describedby={
                      touched.password && errors.password
                        ? "password-error"
                        : undefined
                    }
                    className={`${inputClass("password")} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    disabled={busy}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#64748B] transition-colors hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <FieldError field="password" />
              </div>

              {/* Keep me signed in */}
              <div className="flex items-center justify-between pt-0.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#475569]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    disabled={busy}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1] text-[#1A73E8] focus:ring-[#1A73E8]"
                  />
                  <span>Keep me signed in on this device</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#1A73E8] text-[14.5px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(26,115,232,0.5)] transition-all hover:bg-[#1557B0] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
              >
                {isLoading ? (
                  <>
                    <Loader2
                      size={17}
                      className="animate-spin"
                      aria-hidden="true"
                    />
                    <span>Signing in…</span>
                  </>
                ) : (
                  "Sign in"
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <footer className="flex h-12 items-center justify-center">
          <p className="text-center text-[12.5px] text-[#64748B]">
            <Link href="/terms" className="hover:text-[#0F172A] hover:underline">
              Terms of Service
            </Link>
            <span className="mx-2" aria-hidden="true">
              ·
            </span>
            <Link
              href="/privacy"
              className="hover:text-[#0F172A] hover:underline"
            >
              Privacy Policy
            </Link>
          </p>
        </footer>
      </main>
    </div>
  );
}