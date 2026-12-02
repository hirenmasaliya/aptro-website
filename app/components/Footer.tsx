"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Download,
  ExternalLink,
  Mail,
  MapPin,
  Star,
} from "lucide-react";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.hirenmasaliya.aptro";

const XIcon = ({ size = 18 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 4l16 16" />
    <path d="M4 20L20 4" />
  </svg>
);

const InstagramIcon = ({ size = 18 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

const LinkedinIcon = ({ size = 18 }: { size?: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect width="4" height="12" x="2" y="9" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const PRODUCT_LINKS = [
  { label: "Features", href: "/features" },
  { label: "Solutions", href: "/solutions" },
  { label: "Pricing", href: "/pricing" },
  { label: "Free GST Invoice Tool", href: "/free-gst-invoice-generator" },
  { label: "Download Android App", href: "/download" },
];

const GROWTH_LINKS = [
  { label: "Partner Program", href: "/join" },
  { label: "Resources & Guides", href: "/resources" },
  { label: "Documentation", href: "/docs" },
  { label: "Product Releases", href: "/updates" },
];

const COMPANY_LINKS = [
  { label: "About Aptro", href: "/about" },
  { label: "Book Demo & Support", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E2E8F0] bg-[#FAFBFD] pt-16 pb-24 text-[#475569] md:pb-10">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-14 grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4 lg:pr-6">
            <Link
              href="/"
              className="group mb-4 inline-flex w-fit items-center gap-2.5 rounded-xl py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
              aria-label="Aptro Home"
            >
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-2xs transition-transform duration-200 group-hover:scale-105">
                <Image
                  src="/aptro_logo.png"
                  alt="Aptro Logo"
                  width={32}
                  height={32}
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="text-[20px] font-semibold tracking-tight text-[#0F172A]">
                Aptro
              </span>
              <span className="rounded-md bg-[#E8F0FE] px-2 py-0.5 text-[11px] font-semibold text-[#1967D2]">
                GST &amp; SME
              </span>
            </Link>

            <p className="mb-5 max-w-sm text-[14px] leading-[1.65] text-[#475569]">
              GST billing, inventory tracking, B2B orders, digital khata, and
              staff management built for Indian small businesses, wholesalers,
              and retailers.
            </p>

            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#0F172A] shadow-2xs">
              <Star
                size={14}
                className="fill-[#F59E0B] text-[#F59E0B]"
                aria-hidden="true"
              />
              <span className="font-semibold">4.9</span>
              <span className="text-[#64748B]">· Free on Google Play</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/download"
                className="inline-flex items-center gap-2 rounded-full bg-[#1A73E8] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(26,115,232,0.45)] transition-all hover:bg-[#1557B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
              >
                <Download size={16} aria-hidden="true" />
                <span>Get Aptro App</span>
              </Link>

              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-2.5 text-[13.5px] font-semibold text-[#0F172A] transition-colors hover:border-[#1A73E8] hover:text-[#1A73E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
              >
                <span>Google Play</span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </div>

          <nav aria-label="Product links" className="flex flex-col lg:col-span-2">
            <h3 className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-[#0F172A]">
              Product
            </h3>
            <ul className="m-0 list-none space-y-3 p-0 text-[14px]">
              {PRODUCT_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-[#475569] transition-colors hover:text-[#1A73E8]"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav
            aria-label="Resources and partner links"
            className="flex flex-col lg:col-span-2"
          >
            <h3 className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-[#0F172A]">
              Explore
            </h3>
            <ul className="m-0 list-none space-y-3 p-0 text-[14px]">
              {GROWTH_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center gap-1 text-[#475569] transition-colors hover:text-[#1A73E8]"
                  >
                    <span>{item.label}</span>
                    {item.href === "/join" && (
                      <ArrowUpRight
                        size={14}
                        className="text-[#94A3B8]"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav
            aria-label="Company and legal links"
            className="flex flex-col lg:col-span-2"
          >
            <h3 className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-[#0F172A]">
              Company
            </h3>
            <ul className="m-0 list-none space-y-3 p-0 text-[14px]">
              {COMPANY_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-[#475569] transition-colors hover:text-[#1A73E8]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col lg:col-span-2">
            <h3 className="mb-4 text-[13px] font-semibold uppercase tracking-wider text-[#0F172A]">
              Connect
            </h3>

            <div className="space-y-4 text-[13.5px]">
              <div>
                <p className="mb-1 flex items-center gap-1.5 text-[12px] text-[#64748B]">
                  <Mail size={13} aria-hidden="true" />
                  <span>Support email</span>
                </p>
                <a
                  href="mailto:aptrosuppor@gmail.com"
                  className="break-all font-semibold text-[#1A73E8] transition-colors hover:text-[#1557B0] hover:underline"
                >
                  aptrosuppor@gmail.com
                </a>
              </div>

              <div>
                <p className="mb-1 flex items-center gap-1.5 text-[12px] text-[#64748B]">
                  <MapPin size={13} aria-hidden="true" />
                  <span>Base</span>
                </p>
                <p className="font-medium text-[#0F172A]">
                  Jetpur, Gujarat, India
                </p>
              </div>

              <div>
                <p className="mb-2.5 text-[12px] text-[#64748B]">
                  Official channels
                </p>
                <div className="flex gap-2.5">
                  <a
                    href="https://x.com/aptro_app"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Aptro on X"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#475569] shadow-2xs transition-colors hover:border-[#CBD5E1] hover:bg-[#F1F5F9] hover:text-[#0F172A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                  >
                    <XIcon size={17} />
                  </a>
                  <a
                    href="https://instagram.com/aptroapp"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Aptro on Instagram"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#475569] shadow-2xs transition-colors hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                  >
                    <InstagramIcon size={17} />
                  </a>
                  <a
                    href="https://linkedin.com/company/aptro"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow Aptro on LinkedIn"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#475569] shadow-2xs transition-colors hover:border-[#BFDBFE] hover:bg-[#EFF6FF] hover:text-[#1A73E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
                  >
                    <LinkedinIcon size={17} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[#E2E8F0] pt-6 text-[12.5px] text-[#64748B] sm:flex-row">
          <p>© {currentYear} Aptro. All rights reserved.</p>
          <p>GST Billing, Inventory &amp; Business Management for India</p>
        </div>
      </div>
    </footer>
  );
}