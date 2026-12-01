"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Users,
  X,
} from "lucide-react";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

const buildCustomersUrl = (businessId: string) =>
  `/api/business/${businessId}/customers`;

/* ---------- Types ---------- */

interface Customer {
  id: string;
  company?: string;
  name?: string;
  email?: string;
  phone?: string;
  gstNumber?: string;
  gstin?: string;
  customerType?: string;
  clientType?: string;
  bannerUrl?: string;
  createdAt?: string | number;
  address?: Record<string, unknown> | string | null;
  [key: string]: unknown;
}

interface GlobalMetrics {
  overduePaymentsCount: number;
  pendingPaymentsCount: number;
  totalPendingAmount: number;
}

/* ---------- Helpers ---------- */

const PAGE_SIZE = 15;

const formatAddress = (address: Customer["address"]) => {
  if (!address) return "—";
  if (typeof address === "string") return address.trim() || "—";
  const text = Object.values(address)
    .filter((v) => typeof v === "string" || typeof v === "number")
    .map((v) => String(v).trim())
    .filter(Boolean)
    .join(", ");
  return text || "—";
};

const formatDate = (iso?: string | number) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const formatINR = (n?: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? (n as number) : 0);

const csvSafe = (val: unknown) => {
  const str = String(val ?? "");
  const neutralized = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
};

const getCustomerType = (c: Customer) =>
  (c.customerType || c.clientType || "").trim();

const typeBadgeStyle = (type: string) => {
  const t = type.toLowerCase();
  if (t === "b2b" || t === "wholesale" || t === "distributor") {
    return "border-[#D2E3FC] bg-[#E8F0FE] text-[#1967D2]";
  }
  if (t === "b2c" || t === "retail" || t === "customer") {
    return "border-[#CEEAD6] bg-[#E6F4EA] text-[#137333]";
  }
  return "border-[#DADCE0] bg-[#F1F3F4] text-[#444746]";
};

/* ---------- Customer Detail Slide-Over Drawer ---------- */

function CustomerDrawer({
  customer,
  onClose,
}: {
  customer: Customer | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!customer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [customer, onClose]);

  if (!customer) return null;

  const title = customer.company || customer.name || "Unnamed Customer";
  const cType = getCustomerType(customer);
  const gst = customer.gstin || customer.gstNumber;
  const fullAddr = formatAddress(customer.address);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-drawer-title"
    >
      <div
        className="flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-l border-[#DADCE0] bg-white p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {/* Drawer Header */}
          <div className="flex items-start justify-between border-b border-[#E8EAED] pb-3">
            <div className="flex min-w-0 items-center gap-2.5 pr-2">
              {customer.bannerUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={customer.bannerUrl}
                  alt=""
                  className="h-9 w-9 shrink-0 rounded-lg border border-[#DADCE0] object-cover"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E6F4EA] text-[14px] font-bold text-[#137333]">
                  {title.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <h2
                  id="customer-drawer-title"
                  className="truncate text-[15.5px] font-semibold text-[#1F1F1F]"
                >
                  {title}
                </h2>
                <div className="mt-0.5 flex items-center gap-1.5">
                  {cType && (
                    <span
                      className={`inline-block rounded border px-1.5 py-0.2 text-[10px] font-semibold ${typeBadgeStyle(
                        cType
                      )}`}
                    >
                      {cType}
                    </span>
                  )}
                  <span className="truncate font-mono text-[10.5px] text-[#5F6368]">
                    {customer.id}
                  </span>
                </div>
              </div>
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

          {/* Quick Contact Buttons */}
          {(customer.phone || customer.email) && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              {customer.phone && (
                <a
                  href={`tel:${customer.phone}`}
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] px-2.5 text-[12px] font-medium text-[#1F1F1F] transition-colors hover:bg-[#E8F0FE] hover:text-[#1A73E8]"
                >
                  <Phone size={13} />
                  <span>Call</span>
                </a>
              )}
              {customer.email && (
                <a
                  href={`mailto:${customer.email}`}
                  className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-[#DADCE0] bg-[#F8F9FA] px-2.5 text-[12px] font-medium text-[#1F1F1F] transition-colors hover:bg-[#E8F0FE] hover:text-[#1A73E8]"
                >
                  <Mail size={13} />
                  <span>Email</span>
                </a>
              )}
            </div>
          )}

          {/* Profile Details */}
          <dl className="mt-4 divide-y divide-[#F1F3F4] text-[12.5px]">
            {customer.name && customer.company && (
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-[#5F6368]">Contact Person</dt>
                <dd className="text-right font-medium text-[#1F1F1F]">
                  {customer.name}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-[#5F6368]">Phone</dt>
              <dd className="text-right font-medium text-[#1F1F1F] tabular-nums">
                {customer.phone || "—"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-[#5F6368]">Email</dt>
              <dd className="truncate text-right font-medium text-[#1F1F1F]">
                {customer.email || "—"}
              </dd>
            </div>
            {gst && (
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-[#5F6368]">GSTIN</dt>
                <dd className="font-mono text-right font-semibold text-[#1F1F1F]">
                  {String(gst)}
                </dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-[#5F6368]">Added On</dt>
              <dd className="text-right font-medium text-[#1F1F1F]">
                {formatDate(customer.createdAt)}
              </dd>
            </div>
            <div className="py-2.5">
              <dt className="mb-1 flex items-center gap-1 text-[#5F6368]">
                <MapPin size={12} />
                <span>Billing / Delivery Address</span>
              </dt>
              <dd className="rounded-lg border border-[#E8EAED] bg-[#F8F9FA] p-2.5 text-[12px] leading-relaxed text-[#1F1F1F]">
                {fullAddr}
              </dd>
            </div>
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

export default function CustomerPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [metrics, setMetrics] = useState<GlobalMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );

  // Filters, Sorting & Pagination
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "recent">("name");
  const [page, setPage] = useState(1);

  const fetchCustomers = useCallback(async () => {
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

      const response = await fetch(buildCustomersUrl(businessId), {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("aptro_token");
        sessionStorage.removeItem("aptro_token");
        throw new Error("Session expired. Please sign in again.");
      }

      if (!response.ok) {
        throw new Error(`Failed to fetch customers (${response.status})`);
      }

      const json = await response.json();
      const list: Customer[] =
        json?.data?.customers ?? json?.data?.clients ?? [];
      setCustomers(list);
      setMetrics(json?.data?.globalMetrics ?? null);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while fetching customers.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  useEffect(() => {
    setPage(1);
  }, [search, typeFilter, sortBy]);

  const typeCounts = useMemo(() => {
    const map: Record<string, number> = { all: customers.length };
    customers.forEach((c) => {
      const t = getCustomerType(c);
      if (t) {
        map[t] = (map[t] || 0) + 1;
      }
    });
    return map;
  }, [customers]);

  const typeOptions = useMemo(
    () => Object.keys(typeCounts).filter((k) => k !== "all"),
    [typeCounts]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = customers.filter((c) => {
      const type = getCustomerType(c);
      if (typeFilter !== "all" && type !== typeFilter) return false;
      if (!q) return true;
      const hay = [
        c.company,
        c.name,
        c.email,
        c.phone,
        c.gstin,
        c.gstNumber,
        formatAddress(c.address),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === "recent") {
        const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return (Number.isFinite(tB) ? tB : 0) - (Number.isFinite(tA) ? tA : 0);
      }
      const nameA = (a.company || a.name || "Unnamed").toLowerCase();
      const nameB = (b.company || b.name || "Unnamed").toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [customers, search, typeFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const hasFilters = Boolean(search.trim()) || typeFilter !== "all";
  const resetFilters = () => {
    setSearch("");
    setTypeFilter("all");
  };

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const headers = [
      "Customer / Company",
      "Contact Person",
      "Type",
      "Email",
      "Phone",
      "Address",
      "Added On",
    ];
    const rows = filtered.map((c) => [
      c.company || c.name || "Unnamed",
      c.name || "-",
      getCustomerType(c) || "-",
      c.email || "-",
      c.phone || "-",
      formatAddress(c.address),
      formatDate(c.createdAt),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map(csvSafe).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aptro-customers-${new Date().toISOString().slice(0, 10)}.csv`;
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
        <div className="h-72 rounded-xl bg-[#E8EAED]/70" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`mx-auto max-w-lg p-4 ${jakarta.className}`}>
        <div className="rounded-xl border border-[#FAD2CF] bg-[#FCE8E6] p-4 text-[#C5221F]">
          <p className="text-[14px] font-semibold">
            Couldn&apos;t load customers
          </p>
          <p className="mt-0.5 text-[12.5px]">{error}</p>
          <button
            type="button"
            onClick={fetchCustomers}
            className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#C5221F] px-3 text-[12px] font-medium text-white hover:bg-[#A50E0E]"
          >
            <RefreshCw size={13} /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen w-full overflow-x-clip bg-[#F8F9FA] text-[#1F1F1F] ${jakarta.className}`}
    >
      <div className="mx-auto w-full max-w-[1320px] min-w-0 p-2 sm:p-4">
        {/* --- COMPACT HEADER --- */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2.5">
            <h1 className="text-[19px] font-semibold tracking-tight text-[#1F1F1F]">
              Customers
            </h1>
            <span className="text-[12px] text-[#5F6368]">
              {customers.length}{" "}
              {customers.length === 1 ? "customer" : "customers"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={fetchCustomers}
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
          {/* Total Customers */}
          <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#DADCE0] bg-white p-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Total Customers
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E6F4EA] text-[#137333]">
                <Users size={13} />
              </span>
            </div>
            <p className="mt-1 text-[18px] font-bold leading-tight text-[#1F1F1F] tabular-nums">
              {customers.length}
            </p>
            <div className="mt-1.5 flex items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368]">
              <span>Active accounts</span>
              <span>
                {typeOptions.length}{" "}
                {typeOptions.length === 1 ? "segment" : "segments"}
              </span>
            </div>
          </div>

          {/* Total Pending Receivable */}
          <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#DADCE0] bg-white p-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Total Receivable
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E8F0FE] text-[#1A73E8]">
                <IndianRupee size={13} />
              </span>
            </div>
            <p className="mt-1 text-[18px] font-bold leading-tight text-[#1F1F1F] tabular-nums">
              {formatINR(metrics?.totalPendingAmount)}
            </p>
            <div className="mt-1.5 flex items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368]">
              <span>Pending khata balance</span>
              <span className="font-medium text-[#B06000]">Uncollected</span>
            </div>
          </div>

          {/* Pending Invoices Count */}
          <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#DADCE0] bg-white p-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Pending Invoices
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#FEF7E0] text-[#B06000]">
                <Clock size={13} />
              </span>
            </div>
            <p className="mt-1 text-[18px] font-bold leading-tight text-[#B06000] tabular-nums">
              {metrics?.pendingPaymentsCount ?? 0}
            </p>
            <div className="mt-1.5 flex items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368]">
              <span>Open bills</span>
              <span>Awaiting payment</span>
            </div>
          </div>

          {/* Overdue Invoices Count */}
          <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#DADCE0] bg-white p-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Overdue Invoices
              </span>
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-md ${
                  (metrics?.overduePaymentsCount ?? 0) > 0
                    ? "bg-[#FCE8E6] text-[#C5221F]"
                    : "bg-[#E6F4EA] text-[#137333]"
                }`}
              >
                <AlertCircle size={13} />
              </span>
            </div>
            <p
              className={`mt-1 text-[18px] font-bold leading-tight tabular-nums ${
                (metrics?.overduePaymentsCount ?? 0) > 0
                  ? "text-[#C5221F]"
                  : "text-[#137333]"
              }`}
            >
              {metrics?.overduePaymentsCount ?? 0}
            </p>
            <div className="mt-1.5 flex items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368]">
              <span>Past due date</span>
              <span
                className={
                  (metrics?.overduePaymentsCount ?? 0) > 0
                    ? "font-medium text-[#C5221F]"
                    : "font-medium text-[#137333]"
                }
              >
                {(metrics?.overduePaymentsCount ?? 0) > 0
                  ? "Reminder due"
                  : "On track"}
              </span>
            </div>
          </div>
        </div>

        {/* --- COMPACT TABLE CONTAINER --- */}
        <div className="min-w-0 overflow-hidden rounded-xl border border-[#DADCE0] bg-white shadow-2xs">
          {/* Unified Toolbar */}
          <div className="border-b border-[#E8EAED] bg-white p-2.5">
            <div className="flex flex-col justify-between gap-2 lg:flex-row lg:items-center">
              {/* Type Filter Pill Tabs */}
              <div className="flex max-w-full overflow-x-auto rounded-lg border border-[#DADCE0] bg-[#F8F9FA] p-0.5">
                {["all", ...typeOptions].map((t) => {
                  const active = typeFilter === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTypeFilter(t)}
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
                        {typeCounts[t] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Search & Sort Controls */}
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
                    placeholder="Search customer, phone, GST, city..."
                    className="h-8 w-full rounded-md border border-[#DADCE0] bg-white pl-8 pr-2.5 text-[12px] text-[#1F1F1F] outline-none transition-colors focus:border-[#1A73E8] focus:ring-1 focus:ring-[#1A73E8]"
                  />
                </div>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "name" | "recent")}
                  aria-label="Sort customers"
                  className="h-8 shrink-0 rounded-md border border-[#DADCE0] bg-white px-2.5 text-[12px] font-medium text-[#444746] outline-none focus:border-[#1A73E8]"
                >
                  <option value="name">Sort: Name (A–Z)</option>
                  <option value="recent">Sort: Recently Added</option>
                </select>
              </div>
            </div>

            {hasFilters && (
              <div className="mt-2 flex items-center justify-between rounded-md bg-[#F8F9FA] px-2.5 py-1 text-[11.5px]">
                <span className="text-[#5F6368]">
                  <strong>{filtered.length}</strong> matching customers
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
                No matching customers. Try a different search or filter.
              </div>
            ) : (
              pageRows.map((c) => {
                const title = c.company || c.name || "Unnamed";
                const type = getCustomerType(c);
                return (
                  <div
                    key={c.id}
                    onClick={() => setSelectedCustomer(c)}
                    className="cursor-pointer bg-white p-3 transition-colors active:bg-[#F8F9FA]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2.5">
                        {c.bannerUrl ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={c.bannerUrl}
                            alt=""
                            className="h-8 w-8 shrink-0 rounded-md border border-[#DADCE0] object-cover"
                          />
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#E6F4EA] text-[12px] font-bold text-[#137333]">
                            {title.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-[#1F1F1F]">
                            {title}
                          </p>
                          {c.name && c.company && (
                            <p className="truncate text-[11px] text-[#5F6368]">
                              {c.name}
                            </p>
                          )}
                        </div>
                      </div>

                      {type && (
                        <span
                          className={`shrink-0 rounded border px-1.5 py-0.2 text-[10px] font-semibold ${typeBadgeStyle(
                            type
                          )}`}
                        >
                          {type}
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#F1F3F4] pt-1.5 text-[11.5px] text-[#5F6368]">
                      <span>{c.phone || c.email || "No contact"}</span>
                      <span>Added {formatDate(c.createdAt)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Dense Horizontally Scrollable Table (>= lg) */}
          <div className="hidden min-w-0 overflow-x-auto lg:block">
            <table className="w-full min-w-[880px] border-collapse text-left text-[12.5px]">
              <thead className="bg-[#F8F9FA] text-[10px] font-bold uppercase tracking-wider text-[#5F6368] shadow-[0_1px_0_#DADCE0]">
                <tr>
                  <th className="sticky left-0 z-10 whitespace-nowrap bg-[#F8F9FA] px-3 py-2 shadow-[1px_0_0_#E8EAED]">
                    Customer
                  </th>
                  <th className="whitespace-nowrap px-3 py-2">Type</th>
                  <th className="whitespace-nowrap px-3 py-2">Phone</th>
                  <th className="whitespace-nowrap px-3 py-2">Email</th>
                  <th className="whitespace-nowrap px-3 py-2">Address</th>
                  <th className="whitespace-nowrap px-3 py-2 text-right">
                    Added On
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAED] bg-white">
                {pageRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-[12.5px] text-[#5F6368]"
                    >
                      No matching customers. Try a different search or filter.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((c) => {
                    const title = c.company || c.name || "Unnamed";
                    const type = getCustomerType(c);
                    return (
                      <tr
                        key={c.id}
                        onClick={() => setSelectedCustomer(c)}
                        className="group cursor-pointer transition-colors hover:bg-[#F8FAFD]"
                      >
                        <td className="sticky left-0 z-10 max-w-[240px] bg-white px-3 py-2 shadow-[1px_0_0_#F1F3F4] group-hover:bg-[#F8FAFD]">
                          <div className="flex items-center gap-2.5">
                            {c.bannerUrl ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={c.bannerUrl}
                                alt=""
                                className="h-7 w-7 shrink-0 rounded-md border border-[#DADCE0] object-cover"
                              />
                            ) : (
                              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#E6F4EA] text-[11.5px] font-bold text-[#137333]">
                                {title.charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="truncate font-medium text-[#1F1F1F]">
                                {title}
                              </p>
                              {c.name && c.company && (
                                <p className="truncate text-[11px] text-[#5F6368]">
                                  {c.name}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-3 py-2">
                          {type ? (
                            <span
                              className={`inline-block rounded border px-1.5 py-0.5 text-[10.5px] font-semibold ${typeBadgeStyle(
                                type
                              )}`}
                            >
                              {type}
                            </span>
                          ) : (
                            <span className="text-[#80868B]">—</span>
                          )}
                        </td>

                        <td
                          className="whitespace-nowrap px-3 py-2 text-[#1F1F1F] tabular-nums"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {c.phone ? (
                            <a
                              href={`tel:${c.phone}`}
                              className="hover:text-[#1A73E8] hover:underline"
                            >
                              {c.phone}
                            </a>
                          ) : (
                            <span className="text-[#80868B]">—</span>
                          )}
                        </td>

                        <td
                          className="max-w-[190px] truncate px-3 py-2 text-[#5F6368]"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {c.email ? (
                            <a
                              href={`mailto:${c.email}`}
                              className="hover:text-[#1A73E8] hover:underline"
                            >
                              {c.email}
                            </a>
                          ) : (
                            <span className="text-[#80868B]">—</span>
                          )}
                        </td>

                        <td className="max-w-[260px] truncate px-3 py-2 text-[#5F6368]">
                          {formatAddress(c.address)}
                        </td>

                        <td className="whitespace-nowrap px-3 py-2 text-right text-[#5F6368]">
                          {formatDate(c.createdAt)}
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

      {/* Customer Detail Drawer */}
      <CustomerDrawer
        customer={selectedCustomer}
        onClose={() => setSelectedCustomer(null)}
      />
    </div>
  );
}