"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Menu, X, ArrowRight, Sparkles, Download } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const materialEasing = [0.2, 0, 0, 1] as const;

const navLinks = [
  { name: "Features", href: "/features", description: "GST billing, inventory & payroll" },
  { name: "Solutions", href: "/solutions", description: "For retail, wholesale & distributors" },
  { name: "Pricing", href: "/pricing", description: "Transparent plans for Indian SMEs" },
  { name: "Resources", href: "/resources", description: "GST guides, calculators & help" },
  { name: "Partner with us", href: "/join", description: "Become an Aptro channel partner" },
];

// SiteNavigationElement Schema for Search Engines & AI Crawlers (GEO/AIO)
const navSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: navLinks.map((link, index) => ({
    "@type": "SiteNavigationElement",
    position: index + 1,
    name: link.name,
    description: link.description,
    url: `https://aptro.in${link.href}`, // Replace with your actual domain
  })),
};

export default function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Elevation & glass transition on scroll
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu automatically on route change or desktop resize
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMobileMenuOpen(false);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileMenuOpen(false);
    };

    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleEscape);
    } else {
      document.body.style.overflow = "";
    }

    window.addEventListener("resize", handleResize);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleResize);
    };
  }, [isMobileMenuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isScrolled || isMobileMenuOpen
          ? "border-b border-[#E2E8F0]/90 bg-white/92 shadow-[0_4px_20px_-6px_rgba(15,23,42,0.06)] backdrop-blur-xl"
          : "border-b border-transparent bg-[#FAFBFD]/70 backdrop-blur-md"
      }`}
    >
      {/* Structured Navigation Data for AIO/GEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(navSchema) }}
      />

      <nav
        aria-label="Main Navigation"
        className="mx-auto flex h-16 max-w-[1280px] items-center justify-between px-4 sm:px-6 lg:h-[72px] lg:px-8"
      >
        {/* --- LEFT: LOGO & BRAND --- */}
        <div className="flex items-center gap-8 lg:gap-10">
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="group flex items-center gap-2.5 rounded-xl py-1 pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
            aria-label="Aptro Home - GST Billing & Business Management App"
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white p-1 shadow-xs ring-1 ring-[#E2E8F0] transition-transform duration-200 group-hover:scale-105">
              <Image
                src="/aptro_logo.png"
                alt="Aptro Logo"
                width={32}
                height={32}
                className="h-full w-full object-contain"
                priority
              />
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[21px] font-semibold tracking-[-0.02em] text-[#0F172A]">
                Aptro
              </span>
              <span className="hidden rounded-md bg-[#E8F0FE] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#1967D2] sm:inline-block">
                GST
              </span>
            </div>
          </Link>

          {/* --- CENTER: DESKTOP NAVIGATION WITH SLIDING ACTIVE PILL --- */}
          <div className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const isActive =
                pathname === link.href || pathname?.startsWith(`${link.href}/`);

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={`relative rounded-full px-4 py-2 text-[14px] font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] ${
                    isActive
                      ? "text-[#1A73E8]"
                      : "text-[#475569] hover:bg-[#F1F5F9]/80 hover:text-[#0F172A]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-[#E8F0FE]/90 ring-1 ring-[#D2E3FC]"
                    />
                  )}
                  {link.name}
                </Link>
              );
            })}
          </div>
        </div>

        {/* --- RIGHT: DESKTOP ACTIONS --- */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/login"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full px-4 py-2 text-[14px] font-medium text-[#334155] transition-colors hover:bg-[#F1F5F9] hover:text-[#1A73E8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
          >
            Log in
          </Link>

          <Link
            href="/download"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-5 py-2.5 text-[14px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(26,115,232,0.45)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1557B0] hover:shadow-[0_10px_20px_-4px_rgba(26,115,232,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
          >
            <span>Get Free App</span>
            <ArrowRight
              size={15}
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        {/* --- MOBILE: QUICK CTA + HAMBURGER TOGGLE --- */}
        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/download"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#1A73E8] px-3.5 py-1.5 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#1557B0]"
          >
            <Download size={13} aria-hidden="true" />
            <span>Get App</span>
          </Link>

          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E2E8F0] bg-white text-[#334155] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* --- MOBILE NAVIGATION DRAWER --- */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: materialEasing }}
            className="fixed inset-x-0 top-16 flex h-[calc(100dvh-64px)] flex-col justify-between overflow-y-auto border-t border-[#E2E8F0] bg-white px-5 py-6 lg:hidden"
          >
            <div className="flex flex-col gap-1.5">
              <span className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                Explore Aptro
              </span>

              {navLinks.map((link, idx) => {
                const isActive =
                  pathname === link.href || pathname?.startsWith(`${link.href}/`);

                return (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.04, duration: 0.2 }}
                  >
                    <Link
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`group flex items-center justify-between rounded-2xl px-4 py-3.5 transition-colors ${
                        isActive
                          ? "bg-[#E8F0FE] text-[#1967D2]"
                          : "text-[#0F172A] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <div>
                        <p className="text-[15px] font-semibold">{link.name}</p>
                        <p
                          className={`text-[12px] ${
                            isActive ? "text-[#1967D2]/80" : "text-[#64748B]"
                          }`}
                        >
                          {link.description}
                        </p>
                      </div>
                      <ArrowRight
                        size={17}
                        className={`transition-transform duration-200 group-hover:translate-x-1 ${
                          isActive ? "text-[#1967D2]" : "text-[#94A3B8]"
                        }`}
                      />
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Mobile Drawer Footer CTAs */}
            <div className="mt-6 flex flex-col gap-3 border-t border-[#E2E8F0] pt-5">
              <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] px-3.5 py-2.5 text-[12px] text-[#475569]">
                <Sparkles size={15} className="shrink-0 text-[#1A73E8]" />
                <span>4.8★ Rated by 50,000+ Indian Small Businesses</span>
              </div>

              <Link
                href="/login"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex w-full items-center justify-center rounded-full border border-[#CBD5E1] bg-white py-3 text-[14px] font-semibold text-[#1E293B] transition-colors hover:bg-[#F8FAFC]"
              >
                Log in to Web Dashboard
              </Link>

              <Link
                href="/download"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#1A73E8] py-3 text-[14px] font-semibold text-white shadow-[0_6px_16px_-4px_rgba(26,115,232,0.45)] transition-colors hover:bg-[#1557B0]"
              >
                <span>Download Free App</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}