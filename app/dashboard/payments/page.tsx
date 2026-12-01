"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  ArrowDownLeft,
  ArrowUpRight,
  BarChart3,
  ChevronLeft,
  ChevronRight,
  Download,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Wallet,
  X,
} from "lucide-react";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

/* ---------- Types ---------- */

interface Payment {
  id: string;
  billTotal: number;
  createdAt: number;
  customerName: string;
  gstAmount: number;
  invoiceNumber: string;
  isGstEnabled: boolean;
  method: string;
  orderId: string;
  orderKey: string;
  paymentAmount: number;
  paymentId: string;
  pendingAmount: number;
  referenceNo: string;
  source: string;
  status: string;
  taxableAmount: number;
  type: string; // "Sales" | "Purchase" | "Salary"
}

interface ChartPoint {
  label: string;
  sales: number;
  purchases: number;
  salaries: number;
  amount: number;
}

interface MonthlyPoint {
  monthIndex: number; // 0 = Jan .. 11 = Dec
  monthLabel: string; // "Jan", "Feb", ...
  year: number;
  sales: number;
  purchases: number;
  salaries: number;
  fromDate: string; // "YYYY-MM-DD"
  toDate: string; // "YYYY-MM-DD"
}

interface Summary {
  overall: { netCashFlow: number; totalExpense: number; totalIncome: number };
  purchase: {
    gstPayable: number;
    nonGstPayable: number;
    totalGst: number;
    totalPaid: number;
    totalPayable: number;
    totalPending: number;
  };
  salary: { totalPaid: number };
  sales: {
    gstReceivable: number;
    nonGstReceivable: number;
    totalGst: number;
    totalPending: number;
    totalReceivable: number;
    totalReceived: number;
  };
}

interface PaymentsData {
  chartData: ChartPoint[];
  count: number;
  payments: Payment[];
  summary: Summary;
}

/* ---------- Helpers ---------- */

const PAGE_SIZE = 15;
const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const inr = (n?: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? (n as number) : 0);

const compact = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(Number.isFinite(n) ? n : 0);

const fmtDate = (ms?: number) => {
  if (!ms || !Number.isFinite(ms)) return "—";
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const fmtDateTime = (ms?: number) => {
  if (!ms || !Number.isFinite(ms)) return "—";
  const d = new Date(ms);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const clean = (v?: string | null) => {
  if (!v) return "";
  const trimmed = String(v).trim();
  return trimmed === "" || trimmed === "-" ? "" : trimmed;
};

const csvSafe = (val: unknown) => {
  const str = String(val ?? "");
  const neutralized = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
};

const pad2 = (n: number) => String(n).padStart(2, "0");

const getMonthBounds = (year: number, monthIndex: number) => {
  const lastDay = new Date(year, monthIndex + 1, 0).getDate();
  return {
    fromDate: `${year}-${pad2(monthIndex + 1)}-01`,
    toDate: `${year}-${pad2(monthIndex + 1)}-${pad2(lastDay)}`,
  };
};

function buildMonthlySeries(
  payments: Payment[],
  fallbackChartData: ChartPoint[],
  selectedYear: number
): MonthlyPoint[] {
  const buckets = MONTH_NAMES.map((monthLabel, monthIndex) => {
    const { fromDate, toDate } = getMonthBounds(selectedYear, monthIndex);
    return {
      monthIndex,
      monthLabel,
      year: selectedYear,
      sales: 0,
      purchases: 0,
      salaries: 0,
      fromDate,
      toDate,
    };
  });

  if (payments.length > 0) {
    payments.forEach((p) => {
      const ms = Number(p.createdAt || 0);
      if (!ms || !Number.isFinite(ms)) return;
      const d = new Date(ms);
      if (Number.isNaN(d.getTime()) || d.getFullYear() !== selectedYear) return;
      const m = d.getMonth();
      const val = Number(p.paymentAmount || p.billTotal || 0);
      if (!Number.isFinite(val) || val <= 0) return;

      const t = (p.type || "").toLowerCase();
      if (t === "sales" || t === "sale") {
        buckets[m].sales += val;
      } else if (t === "purchase" || t === "purchases") {
        buckets[m].purchases += val;
      } else if (t === "salary" || t === "salaries") {
        buckets[m].salaries += val;
      }
    });
    return buckets;
  }

  // Fallback if API provides chartData without raw payments
  (fallbackChartData || []).forEach((pt) => {
    const d = new Date(pt.label);
    if (Number.isNaN(d.getTime()) || d.getFullYear() !== selectedYear) return;
    const m = d.getMonth();
    buckets[m].sales += Number(pt.sales || 0);
    buckets[m].purchases += Number(pt.purchases || 0);
    buckets[m].salaries += Number(pt.salaries || 0);
  });

  return buckets;
}

const typeStyles: Record<string, string> = {
  Sales: "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]",
  Purchase: "bg-[#E8F0FE] text-[#1967D2] border-[#D2E3FC]",
  Salary: "bg-[#FEF7E0] text-[#B06000] border-[#FEEFC3]",
};

const statusStyle = (status?: string) => {
  const s = (status || "").toLowerCase();
  if (["paid", "completed", "success", "received"].includes(s))
    return "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]";
  if (s === "pending") return "bg-[#FEF7E0] text-[#B06000] border-[#FEEFC3]";
  if (s.includes("partial"))
    return "bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]";
  if (s === "overdue" || s === "failed")
    return "bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]";
  return "bg-[#F1F3F4] text-[#5F6368] border-[#DADCE0]";
};

/* ---------- Compact Month-Wise Cash Flow Chart ---------- */

function MonthlyCashFlowChart({
  payments,
  fallbackChartData,
  activeFrom,
  activeTo,
  onSelectMonth,
}: {
  payments: Payment[];
  fallbackChartData: ChartPoint[];
  activeFrom: string;
  activeTo: string;
  onSelectMonth: (fromDate: string, toDate: string) => void;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    payments.forEach((p) => {
      const d = new Date(Number(p.createdAt || 0));
      if (!Number.isNaN(d.getTime()) && d.getFullYear() > 1970) {
        years.add(d.getFullYear());
      }
    });
    (fallbackChartData || []).forEach((pt) => {
      const d = new Date(pt.label);
      if (!Number.isNaN(d.getTime()) && d.getFullYear() > 1970) {
        years.add(d.getFullYear());
      }
    });
    if (years.size === 0) years.add(2026);
    return Array.from(years).sort((a, b) => b - a);
  }, [payments, fallbackChartData]);

  const [selectedYear, setSelectedYear] = useState<number>(
    () => availableYears[0] ?? 2026
  );

  useEffect(() => {
    if (availableYears.length > 0 && !availableYears.includes(selectedYear)) {
      setSelectedYear(availableYears[0]);
    }
  }, [availableYears, selectedYear]);

  const monthlyData = useMemo(
    () => buildMonthlySeries(payments, fallbackChartData, selectedYear),
    [payments, fallbackChartData, selectedYear]
  );

  const max = Math.max(
    1,
    ...monthlyData.map((d) => d.sales + d.purchases + d.salaries)
  );
  const H = 104;

  const defaultIdx = useMemo(() => {
    const nonZero = monthlyData
      .map((m, i) => ({ total: m.sales + m.purchases + m.salaries, i }))
      .filter((x) => x.total > 0);
    return nonZero.length > 0 ? nonZero[nonZero.length - 1].i : 0;
  }, [monthlyData]);

  const activePoint =
    hoveredIdx !== null && monthlyData[hoveredIdx]
      ? monthlyData[hoveredIdx]
      : monthlyData[defaultIdx];

  return (
    <div className="mb-3 min-w-0 rounded-xl border border-[#DADCE0] bg-white px-3.5 py-2.5 shadow-2xs">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="font-semibold text-[#1F1F1F]">
            Monthly Cash Flow ({selectedYear})
          </span>
          {activePoint && (
            <span className="text-[#5F6368]">
              ·{" "}
              <strong className="text-[#1F1F1F]">
                {activePoint.monthLabel} {selectedYear}
              </strong>
              : Sales{" "}
              <span className="font-medium text-[#137333] tabular-nums">
                {inr(activePoint.sales)}
              </span>{" "}
              | Purchases{" "}
              <span className="font-medium text-[#1967D2] tabular-nums">
                {inr(activePoint.purchases)}
              </span>{" "}
              | Salaries{" "}
              <span className="font-medium text-[#B06000] tabular-nums">
                {inr(activePoint.salaries)}
              </span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#5F6368]">
          <span className="flex items-center gap-1">
            <i className="inline-block h-2 w-2 rounded-xs bg-[#10B981]" />
            Sales
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block h-2 w-2 rounded-xs bg-[#1A73E8]" />
            Purchases
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block h-2 w-2 rounded-xs bg-[#F59E0B]" />
            Salaries
          </span>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            aria-label="Select chart year"
            className="h-6 rounded border border-[#DADCE0] bg-[#F8F9FA] px-1.5 text-[11px] font-semibold text-[#1F1F1F] outline-none focus:border-[#1A73E8]"
          >
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex min-w-0 gap-2.5">
        <div
          className="flex shrink-0 flex-col justify-between pb-4 text-[10px] font-medium text-[#80868B] tabular-nums"
          style={{ height: H + 16 }}
        >
          <span>₹{compact(max)}</span>
          <span>₹0</span>
        </div>

        <div className="min-w-0 flex-1 overflow-x-auto pb-1">
          <div
            className="grid min-w-[600px] grid-cols-12 items-end gap-1.5"
            style={{ height: H + 16 }}
          >
            {monthlyData.map((m, idx) => {
              const seg = (v: number) => Math.max(0, ((v || 0) / max) * H);
              const isSelected = hoveredIdx === idx;
              const isFilteredMonth =
                activeFrom === m.fromDate && activeTo === m.toDate;

              return (
                <button
                  key={m.monthLabel}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onClick={() => onSelectMonth(m.fromDate, m.toDate)}
                  className={`group flex flex-col items-center rounded-md py-0.5 transition-colors focus:outline-none ${
                    isFilteredMonth ? "bg-[#E8F0FE]/70" : "hover:bg-[#F8F9FA]"
                  }`}
                  aria-label={`${m.monthLabel} ${selectedYear}: Sales ${inr(
                    m.sales
                  )}, Purchases ${inr(m.purchases)}, Salaries ${inr(
                    m.salaries
                  )}`}
                >
                  <div
                    className={`flex flex-col-reverse rounded-t-xs transition-opacity ${
                      hoveredIdx !== null && !isSelected
                        ? "opacity-65"
                        : "opacity-100"
                    }`}
                    style={{ height: H }}
                  >
                    <div
                      className="w-3 rounded-b-2xs bg-[#10B981] sm:w-3.5"
                      style={{ height: seg(m.sales) }}
                    />
                    <div
                      className="w-3 bg-[#1A73E8] sm:w-3.5"
                      style={{ height: seg(m.purchases) }}
                    />
                    <div
                      className="w-3 rounded-t-2xs bg-[#F59E0B] sm:w-3.5"
                      style={{ height: seg(m.salaries) }}
                    />
                  </div>
                  <span
                    className={`mt-1 h-3.5 text-[10px] ${
                      isFilteredMonth
                        ? "font-bold text-[#1A73E8]"
                        : isSelected
                        ? "font-semibold text-[#1F1F1F]"
                        : "font-medium text-[#5F6368]"
                    }`}
                  >
                    {m.monthLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Compact Slide-Over Receipt Drawer ---------- */

function PaymentDrawer({
  payment,
  onClose,
}: {
  payment: Payment | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!payment) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [payment, onClose]);

  if (!payment) return null;

  const details = [
    { label: "Party / Employee", value: clean(payment.customerName) || "—" },
    { label: "Type", value: clean(payment.type) || "—" },
    { label: "Date & Time", value: fmtDateTime(payment.createdAt) },
    {
      label: "Order ID",
      value: clean(payment.orderId) ? `#${clean(payment.orderId)}` : "—",
    },
    { label: "Invoice No.", value: clean(payment.invoiceNumber) || "—" },
    { label: "Method", value: clean(payment.method) || "—" },
    { label: "Reference No.", value: clean(payment.referenceNo) || "—" },
    { label: "Source", value: clean(payment.source) || "—" },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
    >
      <div
        className="flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-l border-[#DADCE0] bg-white p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#E8EAED] pb-3">
            <div className="min-w-0 pr-2">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                Receipt Summary
              </p>
              <h2
                id="drawer-title"
                className="truncate text-[16px] font-semibold text-[#1F1F1F]"
              >
                {clean(payment.customerName) || "Payment Record"}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#DADCE0] text-[#5F6368] hover:bg-[#F1F3F4]"
            >
              <X size={15} />
            </button>
          </div>

          <div className="mt-3.5 rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Paid Amount
              </span>
              <span
                className={`rounded border px-2 py-0.5 text-[10.5px] font-semibold capitalize ${statusStyle(
                  payment.status
                )}`}
              >
                {(payment.status || "Unknown").toLowerCase()}
              </span>
            </div>
            <p className="mt-0.5 text-[22px] font-bold tracking-tight text-[#1F1F1F] tabular-nums">
              {inr(payment.paymentAmount)}
            </p>
            <div className="mt-2.5 grid grid-cols-3 gap-2 border-t border-[#E8EAED] pt-2 text-[11.5px]">
              <div>
                <p className="text-[#5F6368]">Bill Total</p>
                <p className="font-semibold text-[#1F1F1F] tabular-nums">
                  {inr(payment.billTotal)}
                </p>
              </div>
              <div>
                <p className="text-[#5F6368]">GST</p>
                <p className="font-semibold text-[#1F1F1F] tabular-nums">
                  {payment.isGstEnabled ? inr(payment.gstAmount) : "—"}
                </p>
              </div>
              <div>
                <p className="text-[#5F6368]">Pending</p>
                <p
                  className={`font-semibold tabular-nums ${
                    (payment.pendingAmount || 0) > 0
                      ? "text-[#B06000]"
                      : "text-[#137333]"
                  }`}
                >
                  {(payment.pendingAmount || 0) > 0
                    ? inr(payment.pendingAmount)
                    : "₹0"}
                </p>
              </div>
            </div>
          </div>

          <dl className="mt-4 divide-y divide-[#F1F3F4] text-[12.5px]">
            {details.map((d) => (
              <div
                key={d.label}
                className="flex items-center justify-between gap-3 py-2"
              >
                <dt className="text-[#5F6368]">{d.label}</dt>
                <dd className="text-right font-medium capitalize text-[#1F1F1F]">
                  {d.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 h-8 w-full rounded-lg bg-[#1A73E8] text-[12.5px] font-medium text-white hover:bg-[#1557B0]"
        >
          Close
        </button>
      </div>
    </div>
  );
}

/* ---------- Main Page ---------- */

export default function PaymentsPage() {
  const [data, setData] = useState<PaymentsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [showChart, setShowChart] = useState(true);

  // Filters
  const [typeTab, setTypeTab] = useState("all");
  const [status, setStatus] = useState("all");
  const [method, setMethod] = useState("all");
  const [gst, setGst] = useState("all");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [page, setPage] = useState(1);

  const loadPayments = useCallback(async () => {
    const token =
      localStorage.getItem("aptro_token") ||
      sessionStorage.getItem("aptro_token");
    const businessId =
      localStorage.getItem("aptro_uid") || sessionStorage.getItem("aptro_uid");

    if (!businessId) {
      setIsLoading(false);
      setError("Business session not found. Please log in again.");
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      const res = await fetch(`/api/business/${businessId}/payments`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("aptro_token");
        sessionStorage.removeItem("aptro_token");
        throw new Error("Session expired. Please sign in again.");
      }

      if (!res.ok) {
        throw new Error(`Failed to fetch payments (${res.status})`);
      }

      const json = await res.json();
      if (!json?.data) {
        throw new Error("Payment summary payload was empty.");
      }

      setData(json.data as PaymentsData);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while fetching payments.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  useEffect(() => {
    setPage(1);
  }, [typeTab, status, method, gst, search, from, to]);

  const payments = data?.payments ?? [];

  const statusOptions = useMemo(
    () =>
      Array.from(
        new Set(payments.map((p) => clean(p.status)).filter(Boolean))
      ),
    [payments]
  );

  const methodOptions = useMemo(
    () =>
      Array.from(
        new Set(payments.map((p) => clean(p.method)).filter(Boolean))
      ),
    [payments]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const fromMs = from ? new Date(`${from}T00:00:00`).getTime() : null;
    const toMs = to ? new Date(`${to}T23:59:59.999`).getTime() : null;

    return payments
      .filter((p) => {
        if (typeTab !== "all" && p.type !== typeTab) return false;
        if (status !== "all" && clean(p.status) !== status) return false;
        if (method !== "all" && clean(p.method) !== method) return false;
        if (gst === "gst" && !p.isGstEnabled) return false;
        if (gst === "non-gst" && p.isGstEnabled) return false;
        const created = Number(p.createdAt || 0);
        if (fromMs !== null && Number.isFinite(fromMs) && created < fromMs)
          return false;
        if (toMs !== null && Number.isFinite(toMs) && created > toMs)
          return false;
        if (q) {
          const hay = [
            p.customerName,
            p.orderId,
            p.invoiceNumber,
            p.referenceNo,
          ]
            .filter(Boolean)
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
  }, [payments, typeTab, status, method, gst, search, from, to]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const typeCount = (t: string) =>
    t === "all"
      ? payments.length
      : payments.filter((p) => p.type === t).length;

  const activeFilterCount = [
    status !== "all",
    method !== "all",
    gst !== "all",
    Boolean(from),
    Boolean(to),
  ].filter(Boolean).length;

  const hasFilters =
    typeTab !== "all" || Boolean(search.trim()) || activeFilterCount > 0;

  const resetFilters = () => {
    setTypeTab("all");
    setStatus("all");
    setMethod("all");
    setGst("all");
    setSearch("");
    setFrom("");
    setTo("");
  };

  const handleSelectMonth = (fromDate: string, toDate: string) => {
    if (from === fromDate && to === toDate) {
      setFrom("");
      setTo("");
    } else {
      setFrom(fromDate);
      setTo(toDate);
    }
  };

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const headers = [
      "Date",
      "Type",
      "Party",
      "Order ID",
      "Invoice No",
      "Method",
      "Bill Total",
      "Paid",
      "Pending",
      "GST",
      "Status",
    ];
    const rows = filtered.map((p) => [
      fmtDate(p.createdAt),
      p.type || "",
      clean(p.customerName) || "-",
      clean(p.orderId) || "-",
      clean(p.invoiceNumber) || "-",
      clean(p.method) || "-",
      p.billTotal ?? 0,
      p.paymentAmount ?? 0,
      p.pendingAmount ?? 0,
      p.isGstEnabled ? p.gstAmount ?? 0 : 0,
      p.status || "Unknown",
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map(csvSafe).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aptro-payments-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div
        className={`w-full animate-pulse space-y-3 p-3 sm:p-4 ${jakarta.className}`}
      >
        <div className="h-7 w-40 rounded-md bg-[#E8EAED]" />
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-[#E8EAED]/70" />
          ))}
        </div>
        <div className="h-32 rounded-xl bg-[#E8EAED]/70" />
        <div className="h-72 rounded-xl bg-[#E8EAED]/70" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className={`mx-auto max-w-lg p-4 ${jakarta.className}`}>
        <div className="rounded-xl border border-[#FAD2CF] bg-[#FCE8E6] p-4 text-[#C5221F]">
          <p className="text-[14px] font-semibold">
            Couldn&apos;t load payment records
          </p>
          <p className="mt-0.5 text-[12.5px]">{error ?? "No data returned."}</p>
          <button
            type="button"
            onClick={loadPayments}
            className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#C5221F] px-3 text-[12px] font-medium text-white hover:bg-[#A50E0E]"
          >
            <RefreshCw size={13} /> Retry
          </button>
        </div>
      </div>
    );
  }

  const { summary, chartData } = data;

  const compactInputCls =
    "h-8 w-full rounded-md border border-[#DADCE0] bg-white px-2.5 text-[12px] text-[#1F1F1F] outline-none transition-colors focus:border-[#1A73E8] focus:ring-1 focus:ring-[#1A73E8]";

  return (
    <div
      className={`min-h-screen w-full overflow-x-clip bg-[#F8F9FA] text-[#1F1F1F] ${jakarta.className}`}
    >
      <div className="mx-auto w-full max-w-[1320px] min-w-0 p-2 sm:p-4">
        {/* --- COMPACT HEADER --- */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-[19px] font-semibold tracking-tight text-[#1F1F1F]">
              Payments
            </h1>
            <span className="text-[12px] text-[#5F6368]">
              {data.count ?? payments.length} entries
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowChart((v) => !v)}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-medium transition-colors ${
                showChart
                  ? "border-[#D2E3FC] bg-[#E8F0FE] text-[#1967D2]"
                  : "border-[#DADCE0] bg-white text-[#444746] hover:bg-[#F1F3F4]"
              }`}
            >
              <BarChart3 size={13} />
              <span>Chart</span>
            </button>

            <button
              type="button"
              onClick={loadPayments}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DADCE0] bg-white px-2.5 text-[12px] font-medium text-[#1F1F1F] hover:bg-[#F1F3F4]"
            >
              <RefreshCw size={13} className="text-[#5F6368]" />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={exportCsv}
              disabled={filtered.length === 0}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1A73E8] px-3 text-[12px] font-medium text-white hover:bg-[#1557B0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download size={13} />
              <span>Export ({filtered.length})</span>
            </button>
          </div>
        </div>

        {/* --- COMPACT 4-CARD SUMMARY STRIP --- */}
        <div className="mb-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Net Cash Flow */}
          <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#DADCE0] bg-white p-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Net Cash Flow
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E8F0FE] text-[#1A73E8]">
                <Wallet size={13} />
              </span>
            </div>
            <p
              className={`mt-1 text-[18px] font-bold leading-tight tabular-nums ${
                (summary?.overall?.netCashFlow ?? 0) >= 0
                  ? "text-[#1F1F1F]"
                  : "text-[#C5221F]"
              }`}
            >
              {inr(summary?.overall?.netCashFlow)}
            </p>
            <div className="mt-1.5 flex items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] tabular-nums">
              <span className="text-[#137333]">
                In: <strong>{inr(summary?.overall?.totalIncome)}</strong>
              </span>
              <span className="text-[#C5221F]">
                Out: <strong>{inr(summary?.overall?.totalExpense)}</strong>
              </span>
            </div>
          </div>

          {/* Card 2: Sales */}
          <button
            type="button"
            onClick={() =>
              setTypeTab((prev) => (prev === "Sales" ? "all" : "Sales"))
            }
            className={`flex min-w-0 flex-col justify-between rounded-xl border bg-white p-3 text-left shadow-2xs transition-all ${
              typeTab === "Sales"
                ? "border-[#137333] ring-1 ring-[#137333]/20"
                : "border-[#DADCE0] hover:border-[#BDC1C6]"
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Sales Received
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E6F4EA] text-[#137333]">
                <ArrowDownLeft size={13} />
              </span>
            </div>
            <p className="mt-1 text-[18px] font-bold leading-tight text-[#137333] tabular-nums">
              {inr(summary?.sales?.totalReceived)}
            </p>
            <div className="mt-1.5 flex w-full items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368] tabular-nums">
              <span>
                Pending:{" "}
                <strong className="text-[#B06000]">
                  {inr(summary?.sales?.totalPending)}
                </strong>
              </span>
              <span>GST: {inr(summary?.sales?.totalGst)}</span>
            </div>
          </button>

          {/* Card 3: Purchases */}
          <button
            type="button"
            onClick={() =>
              setTypeTab((prev) => (prev === "Purchase" ? "all" : "Purchase"))
            }
            className={`flex min-w-0 flex-col justify-between rounded-xl border bg-white p-3 text-left shadow-2xs transition-all ${
              typeTab === "Purchase"
                ? "border-[#1967D2] ring-1 ring-[#1967D2]/20"
                : "border-[#DADCE0] hover:border-[#BDC1C6]"
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Purchases Paid
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E8F0FE] text-[#1967D2]">
                <ArrowUpRight size={13} />
              </span>
            </div>
            <p className="mt-1 text-[18px] font-bold leading-tight text-[#1967D2] tabular-nums">
              {inr(summary?.purchase?.totalPaid)}
            </p>
            <div className="mt-1.5 flex w-full items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368] tabular-nums">
              <span>
                Pending:{" "}
                <strong className="text-[#B06000]">
                  {inr(summary?.purchase?.totalPending)}
                </strong>
              </span>
              <span>GST: {inr(summary?.purchase?.totalGst)}</span>
            </div>
          </button>

          {/* Card 4: Staff Salary */}
          <button
            type="button"
            onClick={() =>
              setTypeTab((prev) => (prev === "Salary" ? "all" : "Salary"))
            }
            className={`flex min-w-0 flex-col justify-between rounded-xl border bg-white p-3 text-left shadow-2xs transition-all ${
              typeTab === "Salary"
                ? "border-[#B06000] ring-1 ring-[#B06000]/20"
                : "border-[#DADCE0] hover:border-[#BDC1C6]"
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Staff Salary Paid
              </span>
              <span className="rounded bg-[#FEF7E0] px-1.5 py-0.5 text-[10px] font-semibold text-[#B06000]">
                {typeCount("Salary")} entries
              </span>
            </div>
            <p className="mt-1 text-[18px] font-bold leading-tight text-[#1F1F1F] tabular-nums">
              {inr(summary?.salary?.totalPaid)}
            </p>
            <div className="mt-1.5 flex w-full items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368] tabular-nums">
              <span>Billable Total</span>
              <span>
                Receivable: {inr(summary?.sales?.totalReceivable)}
              </span>
            </div>
          </button>
        </div>

        {/* --- MONTH-WISE YEARLY CHART (JAN - DEC) --- */}
        {showChart && (
          <MonthlyCashFlowChart
            payments={payments}
            fallbackChartData={chartData ?? []}
            activeFrom={from}
            activeTo={to}
            onSelectMonth={handleSelectMonth}
          />
        )}

        {/* --- COMPACT LEDGER TABLE CONTAINER --- */}
        <div className="min-w-0 overflow-hidden rounded-xl border border-[#DADCE0] bg-white shadow-2xs">
          {/* Unified Toolbar */}
          <div className="border-b border-[#E8EAED] bg-white p-2.5">
            <div className="flex flex-col justify-between gap-2 lg:flex-row lg:items-center">
              {/* Compact Type Tabs */}
              <div className="flex max-w-full overflow-x-auto rounded-lg border border-[#DADCE0] bg-[#F8F9FA] p-0.5">
                {["all", "Sales", "Purchase", "Salary"].map((t) => {
                  const active = typeTab === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeTab(t)}
                      className={`flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium transition-all ${
                        active
                          ? "bg-white font-semibold text-[#1A73E8] shadow-2xs"
                          : "text-[#5F6368] hover:text-[#1F1F1F]"
                      }`}
                    >
                      <span>{t === "all" ? "All" : t}</span>
                      <span
                        className={`rounded-full px-1.5 text-[10.5px] tabular-nums ${
                          active
                            ? "bg-[#E8F0FE] text-[#1A73E8]"
                            : "bg-[#E8EAED] text-[#5F6368]"
                        }`}
                      >
                        {typeCount(t)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search & Filter Toggle */}
              <div className="flex min-w-0 items-center gap-1.5">
                <div className="relative min-w-0 flex-1 lg:w-64">
                  <Search
                    size={13}
                    className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[#80868B]"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search party, order, invoice..."
                    className={`${compactInputCls} pl-8`}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setShowMobileFilters((v) => !v)}
                  className="inline-flex h-8 shrink-0 items-center gap-1 rounded-md border border-[#DADCE0] bg-white px-2.5 text-[12px] font-medium text-[#444746] lg:hidden"
                >
                  <SlidersHorizontal size={13} />
                  <span>Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1A73E8] text-[10px] text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Compact Filter Row */}
            <div
              className={`mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5 ${
                showMobileFilters ? "grid" : "hidden lg:grid"
              }`}
            >
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by status"
                className={compactInputCls}
              >
                <option value="all">Status: All</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                aria-label="Filter by payment method"
                className={compactInputCls}
              >
                <option value="all">Method: All</option>
                {methodOptions.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>

              <select
                value={gst}
                onChange={(e) => setGst(e.target.value)}
                aria-label="Filter by GST type"
                className={compactInputCls}
              >
                <option value="all">Tax: GST &amp; Non-GST</option>
                <option value="gst">GST bills only</option>
                <option value="non-gst">Non-GST bills only</option>
              </select>

              <input
                type="date"
                value={from}
                max={to || undefined}
                onChange={(e) => setFrom(e.target.value)}
                aria-label="From date"
                className={compactInputCls}
              />

              <input
                type="date"
                value={to}
                min={from || undefined}
                onChange={(e) => setTo(e.target.value)}
                aria-label="To date"
                className={compactInputCls}
              />
            </div>

            {hasFilters && (
              <div className="mt-2 flex items-center justify-between rounded-md bg-[#F8F9FA] px-2.5 py-1 text-[11.5px]">
                <span className="text-[#5F6368]">
                  <strong>{filtered.length}</strong> matching entries
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="font-semibold text-[#1A73E8] hover:underline"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

          {/* Mobile Compact Cards (< lg) */}
          <div className="divide-y divide-[#E8EAED] lg:hidden">
            {pageRows.length === 0 ? (
              <div className="py-10 text-center text-[12.5px] text-[#5F6368]">
                No payment records match your filters.
              </div>
            ) : (
              pageRows.map((p, idx) => {
                const inv = clean(p.invoiceNumber);
                const ord = clean(p.orderId);
                return (
                  <button
                    key={p.id || p.paymentId || `${p.orderKey || "row"}-${idx}`}
                    type="button"
                    onClick={() => setSelectedPayment(p)}
                    className="w-full bg-white p-3 text-left transition-colors active:bg-[#F8F9FA]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[13px] font-semibold text-[#1F1F1F]">
                        {clean(p.customerName) || "—"}
                      </p>
                      <span
                        className={`shrink-0 rounded border px-1.5 py-0.2 text-[10px] font-semibold ${
                          typeStyles[p.type] ??
                          "border-[#DADCE0] bg-[#F1F3F4] text-[#5F6368]"
                        }`}
                      >
                        {p.type || "Entry"}
                      </span>
                    </div>

                    <div className="mt-1 flex items-center justify-between text-[11.5px] text-[#5F6368]">
                      <span>
                        {fmtDate(p.createdAt)}
                        {(ord || inv) &&
                          ` · ${[ord ? `#${ord}` : "", inv]
                            .filter(Boolean)
                            .join(" / ")}`}
                      </span>
                      <span
                        className={`rounded border px-1.5 py-0.2 text-[10px] font-semibold capitalize ${statusStyle(
                          p.status
                        )}`}
                      >
                        {(p.status || "Unknown").toLowerCase()}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[12px] tabular-nums">
                      <span className="text-[#5F6368]">
                        Bill:{" "}
                        <strong className="text-[#1F1F1F]">
                          {inr(p.billTotal)}
                        </strong>
                      </span>
                      <span className="text-[#137333]">
                        Paid:{" "}
                        <strong>
                          {(p.paymentAmount || 0) > 0
                            ? inr(p.paymentAmount)
                            : "—"}
                        </strong>
                      </span>
                      <span
                        className={
                          (p.pendingAmount || 0) > 0
                            ? "font-semibold text-[#B06000]"
                            : "text-[#80868B]"
                        }
                      >
                        Due:{" "}
                        {(p.pendingAmount || 0) > 0
                          ? inr(p.pendingAmount)
                          : "₹0"}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Desktop Dense Horizontally Scrollable Table (>= lg) */}
          <div className="hidden min-w-0 overflow-x-auto lg:block">
            <table className="w-full min-w-[940px] border-collapse text-left text-[12.5px]">
              <thead className="bg-[#F8F9FA] text-[10px] font-bold uppercase tracking-wider text-[#5F6368] shadow-[0_1px_0_#DADCE0]">
                <tr>
                  <th className="whitespace-nowrap px-3 py-2">Date</th>
                  <th className="whitespace-nowrap px-3 py-2">Type</th>
                  <th className="sticky left-0 z-10 whitespace-nowrap bg-[#F8F9FA] px-3 py-2 shadow-[1px_0_0_#E8EAED]">
                    Party
                  </th>
                  <th className="whitespace-nowrap px-3 py-2">
                    Order / Invoice
                  </th>
                  <th className="whitespace-nowrap px-3 py-2">Method</th>
                  <th className="whitespace-nowrap px-3 py-2 text-right">
                    Bill Total
                  </th>
                  <th className="whitespace-nowrap px-3 py-2 text-right">
                    Paid
                  </th>
                  <th className="whitespace-nowrap px-3 py-2 text-right">
                    Pending
                  </th>
                  <th className="whitespace-nowrap px-3 py-2 text-right">
                    GST
                  </th>
                  <th className="whitespace-nowrap px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAED] bg-white">
                {pageRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={10}
                      className="px-4 py-10 text-center text-[12.5px] text-[#5F6368]"
                    >
                      No payments match these filters.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((p, idx) => {
                    const ref = clean(p.referenceNo);
                    const inv = clean(p.invoiceNumber);
                    return (
                      <tr
                        key={
                          p.id || p.paymentId || `${p.orderKey || "row"}-${idx}`
                        }
                        onClick={() => setSelectedPayment(p)}
                        className="group cursor-pointer transition-colors hover:bg-[#F8FAFD]"
                      >
                        <td className="whitespace-nowrap px-3 py-2 text-[#5F6368]">
                          {fmtDate(p.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2">
                          <span
                            className={`inline-block rounded border px-1.5 py-0.5 text-[10.5px] font-semibold ${
                              typeStyles[p.type] ??
                              "border-[#DADCE0] bg-[#F1F3F4] text-[#5F6368]"
                            }`}
                          >
                            {p.type || "Entry"}
                          </span>
                        </td>
                        <td className="sticky left-0 z-10 max-w-[200px] truncate bg-white px-3 py-2 font-medium text-[#1F1F1F] shadow-[1px_0_0_#F1F3F4] group-hover:bg-[#F8FAFD]">
                          {clean(p.customerName) || "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-[#444746]">
                          <span className="font-medium text-[#1A73E8]">
                            {clean(p.orderId) ? `#${clean(p.orderId)}` : "—"}
                          </span>
                          {(inv || ref) && (
                            <span className="ml-1.5 text-[11px] text-[#5F6368]">
                              · {[inv, ref].filter(Boolean).join(" / ")}
                            </span>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 capitalize text-[#5F6368]">
                          {clean(p.method) || "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-right font-medium text-[#1F1F1F] tabular-nums">
                          {inr(p.billTotal)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-right font-semibold text-[#137333] tabular-nums">
                          {(p.paymentAmount || 0) > 0
                            ? inr(p.paymentAmount)
                            : "—"}
                        </td>
                        <td
                          className={`whitespace-nowrap px-3 py-2 text-right tabular-nums ${
                            (p.pendingAmount || 0) > 0
                              ? "font-semibold text-[#B06000]"
                              : "text-[#80868B]"
                          }`}
                        >
                          {(p.pendingAmount || 0) > 0
                            ? inr(p.pendingAmount)
                            : "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-right text-[#5F6368] tabular-nums">
                          {p.isGstEnabled ? inr(p.gstAmount) : "—"}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2">
                          <span
                            className={`inline-block rounded border px-1.5 py-0.5 text-[10.5px] font-semibold capitalize ${statusStyle(
                              p.status
                            )}`}
                          >
                            {(p.status || "Unknown").toLowerCase()}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Compact Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#DADCE0] bg-[#F8F9FA] px-3 py-2 text-[11.5px] text-[#5F6368]">
            <span>
              Showing{" "}
              <strong className="text-[#1F1F1F]">
                {filtered.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)}
              </strong>{" "}
              of <strong className="text-[#1F1F1F]">{filtered.length}</strong>
            </span>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="inline-flex h-6 items-center gap-0.5 rounded border border-[#DADCE0] bg-white px-2 font-medium text-[#444746] hover:bg-[#F1F3F4] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={13} /> Prev
              </button>
              <span className="px-2 font-medium text-[#1F1F1F] tabular-nums">
                {safePage} / {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="inline-flex h-6 items-center gap-0.5 rounded border border-[#DADCE0] bg-white px-2 font-medium text-[#444746] hover:bg-[#F1F3F4] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next <ChevronRight size={13} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Receipt Detail Drawer */}
      <PaymentDrawer
        payment={selectedPayment}
        onClose={() => setSelectedPayment(null)}
      />
    </div>
  );
}