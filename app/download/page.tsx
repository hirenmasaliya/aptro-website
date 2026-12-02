"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  QrCode,
  ShieldCheck,
  Smartphone,
  Star,
} from "lucide-react";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.hirenmasaliya.aptro";

const APP_SPECS = [
  { label: "Package", value: "com.hirenmasaliya.aptro" },
  { label: "Platform", value: "Android 7.0 and up" },
  { label: "Download Size", value: "35 MB" },
  { label: "Version", value: "v1.8.6" },
];

export default function DownloadPage() {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(PLAY_STORE_URL, {
      width: 320,
      margin: 2,
      color: {
        dark: "#0F172A",
        light: "#FFFFFF",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl("");
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(PLAY_STORE_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSaveQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = "aptro-play-store-qr.png";
    link.click();
  };

  return (
    <main className="min-h-screen bg-[#FAFBFD] px-4 pb-24 pt-24 text-[#0F172A] selection:bg-[#D3E3FD] sm:px-6 lg:px-8 lg:pt-28">
      <div className="mx-auto max-w-4xl">
        {/* Top Download Header */}
        <header className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D2E3FC] bg-[#E8F0FE] px-4 py-1.5 text-[13px] font-semibold text-[#1967D2]">
            <Smartphone size={15} aria-hidden="true" />
            <span>Aptro Official Download</span>
          </div>

          <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[#0F172A] sm:text-5xl">
            Download <span className="text-[#1A73E8]">Aptro</span> for Android
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-[15.5px] leading-relaxed text-[#475569]">
            Install the official Aptro app from Google Play or scan the QR code
            with your phone camera.
          </p>
        </header>

        {/* Main Download & Real QR Card */}
        <section
          aria-label="Google Play download and QR code"
          className="grid gap-6 rounded-[32px] border border-[#E2E8F0] bg-white p-6 shadow-[0_16px_40px_-14px_rgba(15,23,42,0.08)] sm:p-8 lg:grid-cols-12"
        >
          {/* Left: App Identity + Direct Play Store Button */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-2 shadow-2xs">
                  <Image
                    src="/aptro_logo.png"
                    alt="Aptro app icon"
                    width={48}
                    height={48}
                    className="h-full w-full object-contain"
                    priority
                  />
                </div>

                <div>
                  <h2 className="text-xl font-semibold text-[#0F172A]">
                    Aptro — GST Billing &amp; Business
                  </h2>
                  <p className="text-[13.5px] text-[#64748B]">
                    By Hiren Masaliya · Google Play Store
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[12.5px]">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FEF7E0] px-2.5 py-0.5 font-semibold text-[#B06000]">
                      <Star
                        size={12}
                        className="fill-[#F59E0B] text-[#F59E0B]"
                        aria-hidden="true"
                      />
                      4.9
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] px-2.5 py-0.5 font-semibold text-[#137333]">
                      <ShieldCheck size={12} aria-hidden="true" />
                      Verified Listing
                    </span>
                  </div>
                </div>
              </div>

              {/* Compact Spec Grid */}
              <dl className="mt-7 grid grid-cols-2 gap-3">
                {APP_SPECS.map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded-2xl border border-[#F1F5F9] bg-[#FAFBFD] px-4 py-3"
                  >
                    <dt className="text-[11.5px] font-semibold uppercase tracking-wider text-[#64748B]">
                      {spec.label}
                    </dt>
                    <dd className="mt-0.5 break-all text-[14px] font-semibold text-[#0F172A]">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Primary & Secondary Download Actions */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1A73E8] px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(26,115,232,0.5)] transition-all hover:-translate-y-0.5 hover:bg-[#1557B0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8] focus-visible:ring-offset-2"
              >
                <Download size={18} aria-hidden="true" />
                <span>Install from Google Play</span>
                <ExternalLink size={15} aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CBD5E1] bg-white px-5 py-3.5 text-[14px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F8FAFC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1A73E8]"
              >
                {copied ? (
                  <>
                    <Check
                      size={16}
                      className="text-[#16A34A]"
                      aria-hidden="true"
                    />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} aria-hidden="true" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right: Real Scannable QR Code */}
          <div className="flex flex-col items-center justify-center rounded-3xl border border-[#E2E8F0] bg-[#FAFBFD] p-6 text-center lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[12px] font-semibold text-[#1967D2] ring-1 ring-[#D2E3FC]">
              <QrCode size={13} aria-hidden="true" />
              <span>Scan to Open Play Store</span>
            </span>

            <div className="my-5 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-2xs">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Scan QR code to open Aptro on Google Play Store"
                  width={176}
                  height={176}
                  className="h-[176px] w-[176px] rounded-lg"
                />
              ) : (
                <div className="flex h-[176px] w-[176px] items-center justify-center text-[12.5px] text-[#64748B]">
                  Loading QR…
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={handleSaveQr}
              disabled={!qrDataUrl}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#0F172A] transition-colors hover:bg-[#F1F5F9] disabled:opacity-50"
            >
              <Download size={14} aria-hidden="true" />
              <span>Download QR Code</span>
            </button>
          </div>
        </section>

        {/* Bottom Web & Support Bar */}
        <div className="mt-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 text-[13.5px] text-[#475569] sm:flex-row">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2
              size={16}
              className="text-[#16A34A]"
              aria-hidden="true"
            />
            <span>Already have an account? Access your workspace online.</span>
          </span>
          <div className="flex items-center gap-4 font-semibold text-[#1A73E8]">
            <Link href="/login" className="hover:underline">
              Web Login
            </Link>
            <Link href="/contact" className="hover:underline">
              Need Help?
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}