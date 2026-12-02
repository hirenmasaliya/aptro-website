"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Download,
  FileText,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from "lucide-react";

type GstRate = 0 | 5 | 12 | 18 | 28;
type SupplyType = "intrastate" | "interstate";

interface LineItem {
  id: string;
  name: string;
  hsn: string;
  qty: number;
  rate: number;
  gstRate: GstRate;
}

const GST_SLABS: GstRate[] = [0, 5, 12, 18, 28];

const INDIAN_STATES = [
  { code: "01", label: "01 - Jammu & Kashmir" },
  { code: "07", label: "07 - Delhi" },
  { code: "08", label: "08 - Rajasthan" },
  { code: "09", label: "09 - Uttar Pradesh" },
  { code: "24", label: "24 - Gujarat" },
  { code: "27", label: "27 - Maharashtra" },
  { code: "29", label: "29 - Karnataka" },
  { code: "32", label: "32 - Kerala" },
  { code: "33", label: "33 - Tamil Nadu" },
  { code: "36", label: "36 - Telangana" },
];

function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

function extractGstinStateCode(gstin: string): string | null {
  const trimmed = gstin.trim().toUpperCase();
  if (trimmed.length < 2) return null;
  const code = trimmed.slice(0, 2);
  return INDIAN_STATES.some((s) => s.code === code) ? code : null;
}

function createInitialItems(): LineItem[] {
  return [
    {
      id: "item-1",
      name: "Cotton Bandhani Dress Set",
      hsn: "6204",
      qty: 10,
      rate: 850,
      gstRate: 5,
    },
    {
      id: "item-2",
      name: "Silk Dupatta Catalog Pack",
      hsn: "6214",
      qty: 5,
      rate: 700,
      gstRate: 5,
    },
  ];
}

function AptroBrandMark({ compact = false }: { compact?: boolean }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="flex items-center gap-2.5">
      {!imgFailed ? (
        <img
          src="/aptro_logo.png"
          alt="Aptro"
          onError={() => setImgFailed(true)}
          className={`${
            compact ? "h-7 w-7 rounded-lg p-0.5" : "h-10 w-10 rounded-xl p-1"
          } border border-[#E2E8F0] bg-white object-contain shadow-2xs`}
        />
      ) : (
        <div
          className={`${
            compact ? "h-7 w-7 rounded-lg text-[13px]" : "h-10 w-10 rounded-xl text-[17px]"
          } flex items-center justify-center bg-[#1A73E8] font-bold text-white shadow-xs`}
        >
          A
        </div>
      )}
      <div>
        <div className="flex items-center gap-2">
          <span
            className={`${
              compact ? "text-[13.5px]" : "text-[17px]"
            } font-bold tracking-tight text-[#0F172A]`}
          >
            Aptro
          </span>
          {!compact && (
            <span className="rounded-full bg-[#E8F0FE] px-2.5 py-0.5 text-[11px] font-semibold text-[#1967D2]">
              Free GST Tool
            </span>
          )}
        </div>
        <p className="text-[11.5px] text-[#64748B]">
          {compact
            ? "Aptro GST Billing & Business Suite"
            : "GST Billing • Inventory • Khata • Payroll"}
        </p>
      </div>
    </div>
  );
}

export default function FreeGstInvoiceGeneratorPage() {
  const [sellerName, setSellerName] = useState("Shree Krishna Enterprises");
  const [sellerGstin, setSellerGstin] = useState("24AABCS1429B1Z5");
  const [sellerAddress, setSellerAddress] = useState(
    "Main Bazar Road, Jetpur, Gujarat - 360370"
  );
  const [sellerPhone, setSellerPhone] = useState("+91 98250 11223");
  const [sellerState, setSellerState] = useState("24 - Gujarat");

  const [buyerName, setBuyerName] = useState("Mahavir Retail Mart");
  const [buyerGstin, setBuyerGstin] = useState("24AAECM8910K1Z2");
  const [buyerAddress, setBuyerAddress] = useState(
    "CG Road, Navrangpura, Ahmedabad, Gujarat - 380009"
  );
  const [buyerState, setBuyerState] = useState("24 - Gujarat");

  const [invoiceNumber, setInvoiceNumber] = useState("INV-2026-104");
  const [invoiceDate, setInvoiceDate] = useState("2026-12-02");
  const [supplyType, setSupplyType] = useState<SupplyType>("intrastate");
  const [autoDetectedTax, setAutoDetectedTax] = useState(false);

  const [bankDetails, setBankDetails] = useState(
    "HDFC Bank • A/C: 50200048192011 • IFSC: HDFC0001248 • UPI: aptro@okhdfcbank"
  );
  const [notes, setNotes] = useState(
    "Goods once sold will not be taken back. Subject to local jurisdiction."
  );
  const [items, setItems] = useState<LineItem[]>(createInitialItems);

  const syncSupplyTypeFromStates = (
    nextSellerState: string,
    nextBuyerState: string
  ) => {
    const sCode = nextSellerState.slice(0, 2);
    const bCode = nextBuyerState.slice(0, 2);
    if (sCode && bCode) {
      setSupplyType(sCode === bCode ? "intrastate" : "interstate");
      setAutoDetectedTax(true);
    }
  };

  const handleSellerGstinChange = (raw: string) => {
    const upper = raw.toUpperCase();
    setSellerGstin(upper);
    const code = extractGstinStateCode(upper);
    if (code) {
      const matched = INDIAN_STATES.find((s) => s.code === code);
      if (matched) {
        setSellerState(matched.label);
        syncSupplyTypeFromStates(matched.label, buyerState);
      }
    }
  };

  const handleBuyerGstinChange = (raw: string) => {
    const upper = raw.toUpperCase();
    setBuyerGstin(upper);
    const code = extractGstinStateCode(upper);
    if (code) {
      const matched = INDIAN_STATES.find((s) => s.code === code);
      if (matched) {
        setBuyerState(matched.label);
        syncSupplyTypeFromStates(sellerState, matched.label);
      }
    }
  };

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}-${prev.length + 1}`,
        name: "",
        hsn: "9983",
        qty: 1,
        rate: 0,
        gstRate: 18,
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) =>
      prev.length > 1 ? prev.filter((row) => row.id !== id) : prev
    );
  };

  const handleUpdateItem = <K extends keyof LineItem>(
    id: string,
    field: K,
    value: LineItem[K]
  ) => {
    setItems((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleReset = () => {
    setSellerName("Shree Krishna Enterprises");
    setSellerGstin("24AABCS1429B1Z5");
    setSellerAddress("Main Bazar Road, Jetpur, Gujarat - 360370");
    setSellerPhone("+91 98250 11223");
    setSellerState("24 - Gujarat");
    setBuyerName("Mahavir Retail Mart");
    setBuyerGstin("24AAECM8910K1Z2");
    setBuyerAddress("CG Road, Navrangpura, Ahmedabad, Gujarat - 380009");
    setBuyerState("24 - Gujarat");
    setInvoiceNumber("INV-2026-104");
    setInvoiceDate("2026-12-02");
    setSupplyType("intrastate");
    setAutoDetectedTax(false);
    setItems(createInitialItems());
  };

  const calculation = useMemo(() => {
    let subtotal = 0;
    let totalCgst = 0;
    let totalSgst = 0;
    let totalIgst = 0;

    const computedRows = items.map((item) => {
      const qty = Math.max(0, Number(item.qty) || 0);
      const rate = Math.max(0, Number(item.rate) || 0);
      const taxableAmount = qty * rate;
      const taxAmount = (taxableAmount * item.gstRate) / 100;

      const cgst = supplyType === "intrastate" ? taxAmount / 2 : 0;
      const sgst = supplyType === "intrastate" ? taxAmount / 2 : 0;
      const igst = supplyType === "interstate" ? taxAmount : 0;
      const lineTotal = taxableAmount + taxAmount;

      subtotal += taxableAmount;
      totalCgst += cgst;
      totalSgst += sgst;
      totalIgst += igst;

      return {
        ...item,
        qty,
        rate,
        taxableAmount,
        cgst,
        sgst,
        igst,
        taxAmount,
        lineTotal,
      };
    });

    const totalTax = totalCgst + totalSgst + totalIgst;
    const grandTotal = subtotal + totalTax;

    return {
      computedRows,
      subtotal,
      totalCgst,
      totalSgst,
      totalIgst,
      totalTax,
      grandTotal,
    };
  }, [items, supplyType]);

  const handlePrintOrSavePdf = () => {
    window.print();
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] pb-28 pt-20 font-sans text-[#0F172A] selection:bg-[#D3E3FD] selection:text-[#041E49] print:bg-white print:p-0">
      {/* Top Aptro Navigation & Export Bar */}
      <header className="mx-auto w-full max-w-[1360px] px-4 sm:px-6 lg:px-8 print:hidden">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white px-5 py-3.5 shadow-2xs">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] transition hover:text-[#0F172A]"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Home
            </Link>
            <span className="h-5 w-px bg-[#E2E8F0]" aria-hidden="true" />
            <AptroBrandMark />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-white px-4 py-2 text-[13px] font-semibold text-[#475569] transition hover:bg-[#F8FAFC]"
            >
              <RotateCcw size={14} aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={handlePrintOrSavePdf}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#CBD5E1] bg-white px-4 py-2 text-[13px] font-semibold text-[#0F172A] transition hover:bg-[#F8FAFC]"
            >
              <Printer size={14} aria-hidden="true" />
              Print
            </button>
            <button
              type="button"
              onClick={handlePrintOrSavePdf}
              className="inline-flex items-center gap-2 rounded-full bg-[#1A73E8] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(26,115,232,0.45)] transition hover:bg-[#1557B0]"
            >
              <Download size={15} aria-hidden="true" />
              Download PDF
            </button>
          </div>
        </div>

        {/* Hero Title & Aptro App Upsell Strip */}
        <div className="mb-10 flex flex-col justify-between gap-6 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-semibold leading-tight tracking-[-0.025em] text-[#0F172A] sm:text-3xl lg:text-[36px]">
              Create a GST invoice in seconds
            </h1>
            <p className="mt-2.5 text-[15px] leading-[1.65] text-[#475569]">
              Enter your business, party, and HSN line items to calculate CGST,
              SGST, or IGST live and export a clean A4 invoice PDF.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D2E3FC] bg-[#F8FAFC] p-5 sm:min-w-[300px]">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A]">
              <ShieldCheck size={17} className="shrink-0 text-[#1A73E8]" />
              <span>Automate stock &amp; udhar with Aptro</span>
            </div>
            <p className="text-[12.5px] leading-[1.55] text-[#475569]">
              Sync invoices with inventory, WhatsApp reminders, and CA-ready
              GSTR reports across Android &amp; Web.
            </p>
            <Link
              href="/download"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1A73E8] hover:text-[#1557B0]"
            >
              Get the Aptro App
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Two-Column Workspace */}
      <div className="mx-auto grid w-full max-w-[1360px] gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 print:block print:max-w-none print:px-0">
        {/* Left: Form Controls */}
        <div className="space-y-7 lg:col-span-6 print:hidden">
          {/* 1. Bill & Tax Split */}
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                1. Bill &amp; Tax Split
              </h2>
              {autoDetectedTax && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F4EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#137333]">
                  <CheckCircle2 size={12} /> State matched from GSTIN
                </span>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Invoice Number
                </label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 text-[14px] font-medium text-[#0F172A] focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Invoice Date
                </label>
                <input
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5 text-[14px] font-medium text-[#0F172A] focus:border-[#1A73E8] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5">
              <span className="mb-2 block text-[12px] font-medium text-[#475569]">
                GST Tax Type
              </span>
              <div className="grid grid-cols-2 gap-2.5 rounded-2xl bg-[#F1F5F9] p-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSupplyType("intrastate");
                    setAutoDetectedTax(false);
                  }}
                  className={`rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                    supplyType === "intrastate"
                      ? "bg-[#1A73E8] text-white shadow-xs"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  Intra-State (CGST + SGST)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSupplyType("interstate");
                    setAutoDetectedTax(false);
                  }}
                  className={`rounded-xl px-3 py-2.5 text-[13px] font-semibold transition ${
                    supplyType === "interstate"
                      ? "bg-[#1A73E8] text-white shadow-xs"
                      : "text-[#475569] hover:text-[#0F172A]"
                  }`}
                >
                  Inter-State (IGST)
                </button>
              </div>
            </div>
          </section>

          {/* 2. Seller & Buyer Details */}
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-7">
            <h2 className="mb-5 flex items-center gap-2 text-[16px] font-semibold text-[#0F172A]">
              <Building2 size={18} className="text-[#1A73E8]" />
              2. Business Details (Billed From)
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Business Name
                </label>
                <input
                  type="text"
                  value={sellerName}
                  onChange={(e) => setSellerName(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Seller GSTIN
                </label>
                <input
                  type="text"
                  value={sellerGstin}
                  onChange={(e) => handleSellerGstinChange(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] uppercase focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  State
                </label>
                <select
                  value={sellerState}
                  onChange={(e) => {
                    setSellerState(e.target.value);
                    syncSupplyTypeFromStates(e.target.value, buyerState);
                  }}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] focus:border-[#1A73E8] focus:outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st.code} value={st.label}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={sellerPhone}
                  onChange={(e) => setSellerPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Business Address
                </label>
                <input
                  type="text"
                  value={sellerAddress}
                  onChange={(e) => setSellerAddress(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
            </div>

            <hr className="my-7 border-[#F1F5F9]" />

            <h2 className="mb-5 flex items-center gap-2 text-[16px] font-semibold text-[#0F172A]">
              <FileText size={18} className="text-[#0D9488]" />
              3. Customer Details (Billed To)
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Customer / Party Name
                </label>
                <input
                  type="text"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Customer GSTIN (Optional)
                </label>
                <input
                  type="text"
                  value={buyerGstin}
                  onChange={(e) => handleBuyerGstinChange(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] uppercase focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Customer State
                </label>
                <select
                  value={buyerState}
                  onChange={(e) => {
                    setBuyerState(e.target.value);
                    syncSupplyTypeFromStates(sellerState, e.target.value);
                  }}
                  className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-[14px] focus:border-[#1A73E8] focus:outline-none"
                >
                  {INDIAN_STATES.map((st) => (
                    <option key={st.code} value={st.label}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Customer Address
                </label>
                <input
                  type="text"
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[14px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* 4. Line Items */}
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-2xs sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-semibold text-[#0F172A]">
                4. Items &amp; GST Rates
              </h2>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F0FE] px-4 py-2 text-[13px] font-semibold text-[#1967D2] transition hover:bg-[#D2E3FC]"
              >
                <Plus size={15} aria-hidden="true" />
                Add Item
              </button>
            </div>

            <div className="space-y-4">
              {items.map((row, idx) => (
                <div
                  key={row.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#FAFBFD] p-4 sm:p-5"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[12px] font-semibold text-[#64748B]">
                      Item #{idx + 1}
                    </span>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(row.id)}
                        aria-label={`Remove item ${idx + 1}`}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[12px] font-medium text-[#DC2626] transition hover:bg-[#FEE2E2]"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3.5 sm:grid-cols-12">
                    <div className="sm:col-span-6">
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        Item / Service Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Bandhani Dress"
                        value={row.name}
                        onChange={(e) =>
                          handleUpdateItem(row.id, "name", e.target.value)
                        }
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        HSN / SAC
                      </label>
                      <input
                        type="text"
                        value={row.hsn}
                        onChange={(e) =>
                          handleUpdateItem(row.id, "hsn", e.target.value)
                        }
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        GST Slab
                      </label>
                      <select
                        value={row.gstRate}
                        onChange={(e) =>
                          handleUpdateItem(
                            row.id,
                            "gstRate",
                            Number(e.target.value) as GstRate
                          )
                        }
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
                      >
                        {GST_SLABS.map((slab) => (
                          <option key={slab} value={slab}>
                            {slab}%
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-6">
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        Quantity
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={row.qty}
                        onChange={(e) =>
                          handleUpdateItem(
                            row.id,
                            "qty",
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-6">
                      <label className="mb-1 block text-[11.5px] font-medium text-[#475569]">
                        Rate per Unit (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        step="any"
                        value={row.rate}
                        onChange={(e) =>
                          handleUpdateItem(
                            row.id,
                            "rate",
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-[13.5px] focus:border-[#1A73E8] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 border-t border-[#F1F5F9] pt-5 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Bank / UPI Details
                </label>
                <input
                  type="text"
                  value={bankDetails}
                  onChange={(e) => setBankDetails(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[13px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[12px] font-medium text-[#475569]">
                  Notes &amp; Terms
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-[13px] focus:border-[#1A73E8] focus:outline-none"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Live A4 GST Tax Invoice Preview (Includes Aptro Print Branding) */}
        <div className="lg:col-span-6 print:w-full">
          <div className="sticky top-24 rounded-3xl border border-[#CBD5E1] bg-white p-6 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.1)] sm:p-8 print:static print:rounded-none print:border-0 print:p-0 print:shadow-none">
            {/* Aptro Brand Strip Visible in Print & Preview */}
            <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <AptroBrandMark compact />
              <span className="rounded bg-[#E8F0FE] px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#1967D2] uppercase print:border print:border-[#CBD5E1] print:bg-[#F8FAFC]">
                Tax Invoice
              </span>
            </div>

            {/* Seller & Invoice Metadata Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#0F172A] pb-5">
              <div>
                <h2 className="text-[22px] font-bold text-[#0F172A]">
                  {sellerName || "Your Business Name"}
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#475569]">
                  GSTIN:{" "}
                  <span className="font-semibold text-[#0F172A]">
                    {sellerGstin || "—"}
                  </span>
                </p>
                <p className="mt-0.5 text-[12px] text-[#64748B]">
                  {sellerAddress} • {sellerPhone}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <p className="text-[13px] font-bold text-[#0F172A]">
                  #{invoiceNumber || "INV-001"}
                </p>
                <p className="text-[12px] text-[#64748B]">
                  Date: {invoiceDate || "—"}
                </p>
                <p className="mt-1 text-[11.5px] font-semibold text-[#1967D2]">
                  {supplyType === "intrastate"
                    ? "Intra-State (CGST + SGST)"
                    : "Inter-State (IGST)"}
                </p>
              </div>
            </div>

            {/* Billed To Box */}
            <div className="mt-5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-[12.5px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-semibold tracking-wider text-[#64748B] uppercase">
                    Billed To:{" "}
                  </span>
                  <span className="text-[14px] font-bold text-[#0F172A]">
                    {buyerName || "Customer Name"}
                  </span>
                </div>
                {buyerGstin && (
                  <span className="text-[12px] font-medium text-[#334155]">
                    GSTIN: {buyerGstin}
                  </span>
                )}
              </div>
              <p className="mt-1 text-[12px] text-[#64748B]">
                {buyerAddress} • State: {buyerState}
              </p>
            </div>

            {/* Line Items Table */}
            <div className="mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12.5px]">
                <thead>
                  <tr className="border-b border-[#CBD5E1] bg-[#F8FAFC] text-[11px] font-semibold text-[#475569] uppercase">
                    <th className="py-2.5 px-2.5">Item</th>
                    <th className="py-2.5 px-2">HSN</th>
                    <th className="py-2.5 px-2 text-right">Qty</th>
                    <th className="py-2.5 px-2 text-right">Rate</th>
                    <th className="py-2.5 px-2 text-right">GST</th>
                    <th className="py-2.5 px-2.5 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {calculation.computedRows.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 px-2.5 font-medium text-[#0F172A]">
                        {row.name || "Untitled Item"}
                      </td>
                      <td className="py-3 px-2 text-[#64748B]">
                        {row.hsn || "—"}
                      </td>
                      <td className="py-3 px-2 text-right text-[#334155]">
                        {row.qty}
                      </td>
                      <td className="py-3 px-2 text-right text-[#334155]">
                        {formatINR(row.rate)}
                      </td>
                      <td className="py-3 px-2 text-right text-[#475569]">
                        {row.gstRate}%
                      </td>
                      <td className="py-3 px-2.5 text-right font-semibold text-[#0F172A]">
                        {formatINR(row.lineTotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Summary & Bank Notes */}
            <div className="mt-6 flex flex-col justify-between gap-6 border-t border-[#E2E8F0] pt-5 sm:flex-row">
              <div className="max-w-xs space-y-2.5 text-[12px] text-[#475569]">
                {bankDetails && (
                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-[#0F172A] uppercase">
                      Bank / Payment Details
                    </p>
                    <p className="mt-0.5 leading-[1.55]">{bankDetails}</p>
                  </div>
                )}
                {notes && (
                  <p className="text-[11.5px] leading-[1.5] text-[#64748B]">
                    {notes}
                  </p>
                )}
              </div>

              <div className="w-full space-y-2 rounded-2xl bg-[#F8FAFC] p-4 text-[13px] sm:w-64">
                <div className="flex justify-between text-[#475569]">
                  <span>Taxable Subtotal</span>
                  <span className="font-medium text-[#0F172A]">
                    {formatINR(calculation.subtotal)}
                  </span>
                </div>

                {supplyType === "intrastate" ? (
                  <>
                    <div className="flex justify-between text-[#475569]">
                      <span>CGST</span>
                      <span>{formatINR(calculation.totalCgst)}</span>
                    </div>
                    <div className="flex justify-between text-[#475569]">
                      <span>SGST</span>
                      <span>{formatINR(calculation.totalSgst)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between text-[#475569]">
                    <span>IGST</span>
                    <span>{formatINR(calculation.totalIgst)}</span>
                  </div>
                )}

                <div className="flex justify-between border-t border-[#CBD5E1] pt-2.5 text-[15px] font-bold text-[#0F172A]">
                  <span>Grand Total</span>
                  <span className="text-[#1A73E8] print:text-[#0F172A]">
                    {formatINR(calculation.grandTotal)}
                  </span>
                </div>
              </div>
            </div>

            {/* Aptro Branded Print Footer */}
            <div className="mt-7 flex items-center justify-between border-t border-[#E2E8F0] pt-3.5 text-[11px] text-[#64748B]">
              <span className="font-semibold text-[#0F172A]">
                Created with Aptro • aptro.vercel.app
              </span>
              <span>Computer-generated GST invoice</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          body {
            background: #ffffff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>
    </main>
  );
}