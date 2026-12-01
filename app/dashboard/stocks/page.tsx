"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  ChevronLeft,
  ChevronRight,
  Download,
  IndianRupee,
  Layers,
  Package,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

/* ---------- Types ---------- */

interface StockItem {
  id: string;
  productId: string;
  name: string;
  category?: string;
  supplier?: string;
  type?: string; // "Kit" | "Product"
  unit?: string;
  price: number;
  gst?: number;
  stock: number;
}

interface ChartPoint {
  date: string; // e.g. "2026-10-W1"
  displayDate: string; // e.g. "W1"
  salesQuantity: number;
  salesRevenue: number;
  purchaseQuantity: number;
  [key: string]: unknown;
}

interface StockSummary {
  lowStockItemsCount: number;
  totalInventoryValue: number;
  totalItems: number;
  totalKits: number;
  totalProducts: number;
}

interface StockData {
  chartData: ChartPoint[];
  stockList: StockItem[];
  summary: StockSummary;
}

/* ---------- Constants & Helpers ---------- */

const LOW_STOCK_THRESHOLD = 10;
const PAGE_SIZE = 15;

type StockState = "out" | "low" | "in";

const stockState = (qty: number): StockState =>
  qty <= 0 ? "out" : qty <= LOW_STOCK_THRESHOLD ? "low" : "in";

const stateLabel: Record<StockState, string> = {
  in: "In stock",
  low: "Low stock",
  out: "Out of stock",
};

const stateStyle: Record<StockState, string> = {
  in: "bg-[#E6F4EA] text-[#137333] border-[#CEEAD6]",
  low: "bg-[#FEF7E0] text-[#B06000] border-[#FEEFC3]",
  out: "bg-[#FCE8E6] text-[#C5221F] border-[#FAD2CF]",
};

const inr = (n?: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? (n as number) : 0);

const num = (n?: number) =>
  new Intl.NumberFormat("en-IN").format(Number.isFinite(n) ? (n as number) : 0);

const csvSafe = (val: unknown) => {
  const str = String(val ?? "");
  const neutralized = /^[=+\-@]/.test(str) ? `'${str}` : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
};

/* ---------- Compact Weekly Movement Chart ---------- */

function CompactMovementChart({ data }: { data: ChartPoint[] }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const max = Math.max(
    1,
    ...data.flatMap((d) => [d.salesQuantity || 0, d.purchaseQuantity || 0])
  );
  const H = 104;

  const totals = useMemo(() => {
    return data.reduce(
      (acc, d) => {
        acc.sold += Number(d.salesQuantity || 0);
        acc.bought += Number(d.purchaseQuantity || 0);
        acc.revenue += Number(d.salesRevenue || 0);
        return acc;
      },
      { sold: 0, bought: 0, revenue: 0 }
    );
  }, [data]);

  const activePoint =
    hoveredIdx !== null && data[hoveredIdx]
      ? data[hoveredIdx]
      : data[data.length - 1];

  return (
    <div className="mb-3 min-w-0 rounded-xl border border-[#DADCE0] bg-white px-3.5 py-2.5 shadow-2xs">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="font-semibold text-[#1F1F1F]">
            Weekly Stock Movement
          </span>
          {activePoint && (
            <span className="text-[#5F6368]">
              ·{" "}
              <strong className="text-[#1F1F1F]">
                {activePoint.displayDate || activePoint.date}
              </strong>
              : Sold{" "}
              <span className="font-semibold text-[#137333] tabular-nums">
                {num(activePoint.salesQuantity)}
              </span>{" "}
              ({inr(activePoint.salesRevenue)}) | Purchased{" "}
              <span className="font-semibold text-[#1967D2] tabular-nums">
                {num(activePoint.purchaseQuantity)}
              </span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#5F6368]">
          <span className="hidden sm:inline tabular-nums">
            Total: {num(totals.sold)} sold · {num(totals.bought)} bought ·{" "}
            <strong className="text-[#1F1F1F]">{inr(totals.revenue)}</strong>
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block h-2 w-2 rounded-xs bg-[#10B981]" />
            Sold
          </span>
          <span className="flex items-center gap-1">
            <i className="inline-block h-2 w-2 rounded-xs bg-[#1A73E8]" />
            Purchased
          </span>
        </div>
      </div>

      <div className="flex min-w-0 gap-2.5">
        <div
          className="flex shrink-0 flex-col justify-between pb-4 text-[10px] font-medium text-[#80868B] tabular-nums"
          style={{ height: H + 16 }}
        >
          <span>{num(max)}</span>
          <span>0</span>
        </div>

        <div className="min-w-0 flex-1 overflow-x-auto pb-1">
          <div
            className="flex w-max items-end gap-2 pr-2"
            style={{ height: H + 16 }}
          >
            {data.map((d, idx) => {
              const isSelected = hoveredIdx === idx;
              return (
                <button
                  key={`${d.date}-${idx}`}
                  type="button"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(idx)}
                  className="flex min-w-[44px] shrink-0 flex-col items-center rounded-md py-0.5 focus:outline-none"
                  aria-label={`${d.date}: Sold ${num(
                    d.salesQuantity
                  )}, Purchased ${num(d.purchaseQuantity)}`}
                >
                  <div
                    className={`flex items-end gap-1 transition-opacity ${
                      hoveredIdx !== null && !isSelected
                        ? "opacity-60"
                        : "opacity-100"
                    }`}
                    style={{ height: H }}
                  >
                    <div
                      className="w-2.5 rounded-t-2xs bg-[#10B981] transition-all"
                      style={{
                        height: Math.max(
                          d.salesQuantity > 0 ? 3 : 0,
                          ((d.salesQuantity || 0) / max) * H
                        ),
                      }}
                    />
                    <div
                      className="w-2.5 rounded-t-2xs bg-[#1A73E8] transition-all"
                      style={{
                        height: Math.max(
                          d.purchaseQuantity > 0 ? 3 : 0,
                          ((d.purchaseQuantity || 0) / max) * H
                        ),
                      }}
                    />
                  </div>
                  <span
                    className={`mt-1 h-3.5 whitespace-nowrap text-[10px] ${
                      isSelected
                        ? "font-bold text-[#1A73E8]"
                        : "font-medium text-[#5F6368]"
                    }`}
                  >
                    {d.displayDate}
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

/* ---------- Quick-View Stock Item Drawer ---------- */

function StockDrawer({
  item,
  onClose,
}: {
  item: StockItem | null;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [item, onClose]);

  if (!item) return null;

  const state = stockState(item.stock);
  const totalVal = (item.price || 0) * Math.max(0, item.stock || 0);

  const details = [
    { label: "Product / SKU ID", value: item.productId || item.id || "—" },
    { label: "Item Type", value: item.type || "Product" },
    { label: "Category", value: item.category || "Uncategorized" },
    { label: "Supplier", value: item.supplier || "—" },
    { label: "Unit", value: item.unit || "pcs" },
    {
      label: "GST Rate",
      value: item.gst != null ? `${item.gst}%` : "Not specified",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/30 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="stock-drawer-title"
    >
      <div
        className="flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-l border-[#DADCE0] bg-white p-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between border-b border-[#E8EAED] pb-3">
            <div className="min-w-0 pr-2">
              <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                Inventory Item
              </p>
              <h2
                id="stock-drawer-title"
                className="truncate text-[16px] font-semibold text-[#1F1F1F]"
              >
                {item.name}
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

          {/* Valuation Box */}
          <div className="mt-3.5 rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-3">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Available Quantity
              </span>
              <span
                className={`rounded border px-2 py-0.5 text-[10.5px] font-semibold ${stateStyle[state]}`}
              >
                {stateLabel[state]}
              </span>
            </div>
            <p className="mt-0.5 text-[22px] font-bold tracking-tight text-[#1F1F1F] tabular-nums">
              {num(item.stock)}{" "}
              <span className="text-[13px] font-medium text-[#5F6368]">
                {item.unit || "units"}
              </span>
            </p>
            <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-[#E8EAED] pt-2 text-[11.5px]">
              <div>
                <p className="text-[#5F6368]">Unit Price</p>
                <p className="font-semibold text-[#1F1F1F] tabular-nums">
                  {inr(item.price)}
                </p>
              </div>
              <div>
                <p className="text-[#5F6368]">Total Stock Value</p>
                <p className="font-semibold text-[#137333] tabular-nums">
                  {inr(totalVal)}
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
                <dd className="text-right font-medium text-[#1F1F1F]">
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

export default function StockPage() {
  const [data, setData] = useState<StockData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const [showChart, setShowChart] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  // Filters & Sorting
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [category, setCategory] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | StockState | "needs-restock">("all");
  const [sortBy, setSortBy] = useState("name");
  const [page, setPage] = useState(1);

  const loadStock = useCallback(async () => {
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

      const res = await fetch(`/api/business/${businessId}/stock`, {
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
        throw new Error(`Failed to fetch stock (${res.status})`);
      }

      const json = await res.json();
      if (!json?.data) {
        throw new Error("Stock payload was empty.");
      }

      setData(json.data as StockData);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong while fetching stock.";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStock();
  }, [loadStock]);

  useEffect(() => {
    setPage(1);
  }, [search, typeFilter, category, stockFilter, sortBy]);

  const items = data?.stockList ?? [];

  const counts = useMemo(() => {
    let inCount = 0;
    let lowCount = 0;
    let outCount = 0;
    items.forEach((i) => {
      const s = stockState(i.stock);
      if (s === "in") inCount++;
      else if (s === "low") lowCount++;
      else outCount++;
    });
    return {
      all: items.length,
      in: inCount,
      low: lowCount,
      out: outCount,
      needsRestock: lowCount + outCount,
    };
  }, [items]);

  const typeOptions = useMemo(
    () =>
      Array.from(new Set(items.map((i) => i.type).filter(Boolean) as string[])),
    [items]
  );

  const categoryOptions = useMemo(
    () =>
      Array.from(
        new Set(items.map((i) => i.category).filter(Boolean) as string[])
      ),
    [items]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = items.filter((i) => {
      if (typeFilter !== "all" && i.type !== typeFilter) return false;
      if (category !== "all" && i.category !== category) return false;
      const st = stockState(i.stock);
      if (stockFilter === "needs-restock") {
        if (st === "in") return false;
      } else if (stockFilter !== "all" && st !== stockFilter) {
        return false;
      }
      if (q) {
        const hay = [i.name, i.category, i.supplier, i.productId]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "stock-asc":
          return (a.stock ?? 0) - (b.stock ?? 0);
        case "stock-desc":
          return (b.stock ?? 0) - (a.stock ?? 0);
        case "value-desc":
          return (b.price ?? 0) * (b.stock ?? 0) - (a.price ?? 0) * (a.stock ?? 0);
        default:
          return (a.name || "").localeCompare(b.name || "");
      }
    });
  }, [items, search, typeFilter, category, stockFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const extraFilterCount = [
    typeFilter !== "all",
    category !== "all",
    sortBy !== "name",
  ].filter(Boolean).length;

  const hasFilters =
    Boolean(search.trim()) ||
    stockFilter !== "all" ||
    typeFilter !== "all" ||
    category !== "all";

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setCategory("all");
    setStockFilter("all");
    setSortBy("name");
  };

  const exportCsv = () => {
    if (filtered.length === 0) return;
    const headers = [
      "Item Name",
      "Product ID",
      "Type",
      "Category",
      "Supplier",
      "Price (INR)",
      "GST (%)",
      "Stock Qty",
      "Unit",
      "Stock Value (INR)",
      "Status",
    ];
    const rows = filtered.map((i) => [
      i.name || "",
      i.productId || i.id || "",
      i.type || "Product",
      i.category || "-",
      i.supplier || "-",
      i.price ?? 0,
      i.gst ?? 0,
      i.stock ?? 0,
      i.unit || "pcs",
      (i.price ?? 0) * Math.max(0, i.stock ?? 0),
      stateLabel[stockState(i.stock)],
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map(csvSafe).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aptro-stock-${new Date().toISOString().slice(0, 10)}.csv`;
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
          <p className="text-[14px] font-semibold">Couldn&apos;t load stock</p>
          <p className="mt-0.5 text-[12.5px]">{error ?? "No data returned."}</p>
          <button
            type="button"
            onClick={loadStock}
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
              Stock &amp; Inventory
            </h1>
            <span className="text-[12px] text-[#5F6368]">
              {summary.totalItems}{" "}
              {summary.totalItems === 1 ? "item" : "items"}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {Array.isArray(chartData) && chartData.length > 0 && (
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
                <span>Movement</span>
              </button>
            )}

            <button
              type="button"
              onClick={loadStock}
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
          {/* Card 1: Total Inventory Value */}
          <div className="flex min-w-0 flex-col justify-between rounded-xl border border-[#DADCE0] bg-white p-3 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Inventory Value
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E6F4EA] text-[#137333]">
                <IndianRupee size={13} />
              </span>
            </div>
            <p className="mt-1 text-[18px] font-bold leading-tight text-[#1F1F1F] tabular-nums">
              {inr(summary.totalInventoryValue)}
            </p>
            <div className="mt-1.5 flex items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368]">
              <span>At selling valuation</span>
              <span className="font-medium text-[#137333]">Active stock</span>
            </div>
          </div>

          {/* Card 2: Total Items (Click to reset type) */}
          <button
            type="button"
            onClick={() => setTypeFilter("all")}
            className={`flex min-w-0 flex-col justify-between rounded-xl border bg-white p-3 text-left shadow-2xs transition-all ${
              typeFilter === "all"
                ? "border-[#1A73E8] ring-1 ring-[#1A73E8]/20"
                : "border-[#DADCE0] hover:border-[#BDC1C6]"
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Catalog Items
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E8F0FE] text-[#1A73E8]">
                <Package size={13} />
              </span>
            </div>
            <p className="mt-1 text-[18px] font-bold leading-tight text-[#1F1F1F] tabular-nums">
              {num(summary.totalItems)}
            </p>
            <div className="mt-1.5 flex w-full items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368] tabular-nums">
              <span>{num(summary.totalProducts)} products</span>
              <span>{num(summary.totalKits)} kits</span>
            </div>
          </button>

          {/* Card 3: Products vs Kits (Click to filter Kits) */}
          <button
            type="button"
            onClick={() =>
              setTypeFilter((prev) => (prev === "Kit" ? "all" : "Kit"))
            }
            className={`flex min-w-0 flex-col justify-between rounded-xl border bg-white p-3 text-left shadow-2xs transition-all ${
              typeFilter === "Kit"
                ? "border-[#1967D2] ring-1 ring-[#1967D2]/20"
                : "border-[#DADCE0] hover:border-[#BDC1C6]"
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Combo Kits
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#E8F0FE] text-[#1967D2]">
                <Layers size={13} />
              </span>
            </div>
            <p className="mt-1 text-[18px] font-bold leading-tight text-[#1967D2] tabular-nums">
              {num(summary.totalKits)}
            </p>
            <div className="mt-1.5 flex w-full items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] text-[#5F6368]">
              <span>Bundled SKUs</span>
              <span className="font-medium text-[#1A73E8]">
                {typeFilter === "Kit" ? "Filtered" : "Click to filter"}
              </span>
            </div>
          </button>

          {/* Card 4: Low / Out of Stock (Click to filter) */}
          <button
            type="button"
            onClick={() =>
              setStockFilter((prev) =>
                prev === "needs-restock" ? "all" : "needs-restock"
              )
            }
            className={`flex min-w-0 flex-col justify-between rounded-xl border bg-white p-3 text-left shadow-2xs transition-all ${
              stockFilter === "needs-restock"
                ? "border-[#B06000] ring-1 ring-[#B06000]/20"
                : "border-[#DADCE0] hover:border-[#BDC1C6]"
            }`}
          >
            <div className="flex w-full items-center justify-between gap-2">
              <span className="text-[11.5px] font-medium text-[#5F6368]">
                Needs Restock
              </span>
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-md ${
                  counts.needsRestock > 0
                    ? "bg-[#FEF7E0] text-[#B06000]"
                    : "bg-[#F1F3F4] text-[#5F6368]"
                }`}
              >
                <AlertTriangle size={13} />
              </span>
            </div>
            <p
              className={`mt-1 text-[18px] font-bold leading-tight tabular-nums ${
                counts.needsRestock > 0 ? "text-[#B06000]" : "text-[#1F1F1F]"
              }`}
            >
              {num(counts.needsRestock)}
            </p>
            <div className="mt-1.5 flex w-full items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[11px] tabular-nums">
              <span className="text-[#B06000]">
                Low (≤{LOW_STOCK_THRESHOLD}): <strong>{counts.low}</strong>
              </span>
              <span className="text-[#C5221F]">
                Out: <strong>{counts.out}</strong>
              </span>
            </div>
          </button>
        </div>

        {/* --- COLLAPSIBLE WEEKLY MOVEMENT CHART --- */}
        {showChart && Array.isArray(chartData) && chartData.length > 0 && (
          <CompactMovementChart data={chartData} />
        )}

        {/* --- COMPACT STOCK TABLE CONTAINER --- */}
        <div className="min-w-0 overflow-hidden rounded-xl border border-[#DADCE0] bg-white shadow-2xs">
          {/* Unified Toolbar */}
          <div className="border-b border-[#E8EAED] bg-white p-2.5">
            <div className="flex flex-col justify-between gap-2 lg:flex-row lg:items-center">
              {/* Stock Level Pill Tabs */}
              <div className="flex max-w-full overflow-x-auto rounded-lg border border-[#DADCE0] bg-[#F8F9FA] p-0.5">
                {(
                  [
                    { id: "all", label: "All", count: counts.all },
                    { id: "in", label: "In Stock", count: counts.in },
                    { id: "low", label: "Low Stock", count: counts.low },
                    { id: "out", label: "Out of Stock", count: counts.out },
                  ] as const
                ).map((tab) => {
                  const active = stockFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStockFilter(tab.id)}
                      className={`flex shrink-0 items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium transition-all ${
                        active
                          ? "bg-white font-semibold text-[#1A73E8] shadow-2xs"
                          : "text-[#5F6368] hover:text-[#1F1F1F]"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 text-[10.5px] tabular-nums ${
                          active
                            ? "bg-[#E8F0FE] text-[#1A73E8]"
                            : "bg-[#E8EAED] text-[#5F6368]"
                        }`}
                      >
                        {tab.count}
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
                    placeholder="Search item, category, supplier..."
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
                  {extraFilterCount > 0 && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#1A73E8] text-[10px] text-white">
                      {extraFilterCount}
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Secondary Filter Row */}
            <div
              className={`mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3 ${
                showMobileFilters ? "grid" : "hidden lg:grid"
              }`}
            >
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                aria-label="Filter by type"
                className={compactInputCls}
              >
                <option value="all">Type: All</option>
                {typeOptions.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className={compactInputCls}
              >
                <option value="all">Category: All</option>
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort items"
                className={compactInputCls}
              >
                <option value="name">Sort: Name (A–Z)</option>
                <option value="stock-asc">Sort: Stock (Low to High)</option>
                <option value="stock-desc">Sort: Stock (High to Low)</option>
                <option value="value-desc">Sort: Value (High to Low)</option>
              </select>
            </div>

            {hasFilters && (
              <div className="mt-2 flex items-center justify-between rounded-md bg-[#F8F9FA] px-2.5 py-1 text-[11.5px]">
                <span className="text-[#5F6368]">
                  <strong>{filtered.length}</strong> matching items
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
                No items match these filters.
              </div>
            ) : (
              pageRows.map((i) => {
                const state = stockState(i.stock);
                return (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => setSelectedItem(i)}
                    className="w-full bg-white p-3 text-left transition-colors active:bg-[#F8F9FA]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F1F3F4] text-[12px] font-bold text-[#444746]">
                          {(i.name || "?").charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-[#1F1F1F]">
                            {i.name}
                          </p>
                          <p className="truncate text-[11px] text-[#5F6368]">
                            {[i.category, i.supplier].filter(Boolean).join(" · ") ||
                              i.type ||
                              "Standard"}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded border px-1.5 py-0.2 text-[10px] font-semibold ${stateStyle[state]}`}
                      >
                        {stateLabel[state]}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between border-t border-[#F1F3F4] pt-1.5 text-[12px] tabular-nums">
                      <span className="text-[#5F6368]">
                        Price: <strong className="text-[#1F1F1F]">{inr(i.price)}</strong>
                      </span>
                      <span className="text-[#1F1F1F]">
                        Qty:{" "}
                        <strong>
                          {num(i.stock)} {i.unit || ""}
                        </strong>
                      </span>
                      <span className="font-semibold text-[#137333]">
                        {inr((i.price || 0) * Math.max(0, i.stock || 0))}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Desktop Dense Horizontally Scrollable Table (>= lg) */}
          <div className="hidden min-w-0 overflow-x-auto lg:block">
            <table className="w-full min-w-[920px] border-collapse text-left text-[12.5px]">
              <thead className="bg-[#F8F9FA] text-[10px] font-bold uppercase tracking-wider text-[#5F6368] shadow-[0_1px_0_#DADCE0]">
                <tr>
                  <th className="sticky left-0 z-10 whitespace-nowrap bg-[#F8F9FA] px-3 py-2 shadow-[1px_0_0_#E8EAED]">
                    Item
                  </th>
                  <th className="whitespace-nowrap px-3 py-2">Type</th>
                  <th className="whitespace-nowrap px-3 py-2">Category</th>
                  <th className="whitespace-nowrap px-3 py-2">Supplier</th>
                  <th className="whitespace-nowrap px-3 py-2 text-right">
                    Price
                  </th>
                  <th className="whitespace-nowrap px-3 py-2 text-right">
                    GST
                  </th>
                  <th className="whitespace-nowrap px-3 py-2 text-right">
                    In Stock
                  </th>
                  <th className="whitespace-nowrap px-3 py-2 text-right">
                    Stock Value
                  </th>
                  <th className="whitespace-nowrap px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAED] bg-white">
                {pageRows.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-10 text-center text-[12.5px] text-[#5F6368]"
                    >
                      No items match these filters.
                    </td>
                  </tr>
                ) : (
                  pageRows.map((i) => {
                    const state = stockState(i.stock);
                    const stockVal = (i.price || 0) * Math.max(0, i.stock || 0);
                    return (
                      <tr
                        key={i.id}
                        onClick={() => setSelectedItem(i)}
                        className="group cursor-pointer transition-colors hover:bg-[#F8FAFD]"
                      >
                        <td className="sticky left-0 z-10 max-w-[230px] bg-white px-3 py-2 shadow-[1px_0_0_#F1F3F4] group-hover:bg-[#F8FAFD]">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#F1F3F4] text-[11.5px] font-bold text-[#444746]">
                              {(i.name || "?").charAt(0).toUpperCase()}
                            </div>
                            <span className="truncate font-medium text-[#1F1F1F]">
                              {i.name}
                            </span>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-3 py-2">
                          {i.type ? (
                            <span
                              className={`inline-block rounded border px-1.5 py-0.5 text-[10.5px] font-semibold ${
                                i.type === "Kit"
                                  ? "border-[#D2E3FC] bg-[#E8F0FE] text-[#1967D2]"
                                  : "border-[#DADCE0] bg-[#F1F3F4] text-[#444746]"
                              }`}
                            >
                              {i.type}
                            </span>
                          ) : (
                            "—"
                          )}
                        </td>

                        <td className="whitespace-nowrap px-3 py-2 text-[#5F6368]">
                          {i.category || "—"}
                        </td>

                        <td className="whitespace-nowrap px-3 py-2 text-[#5F6368]">
                          {i.supplier || "—"}
                        </td>

                        <td className="whitespace-nowrap px-3 py-2 text-right font-medium text-[#1F1F1F] tabular-nums">
                          {inr(i.price)}
                        </td>

                        <td className="whitespace-nowrap px-3 py-2 text-right text-[#5F6368] tabular-nums">
                          {i.gst != null ? `${i.gst}%` : "—"}
                        </td>

                        <td className="whitespace-nowrap px-3 py-2 text-right font-semibold text-[#1F1F1F] tabular-nums">
                          {num(i.stock)}
                          {i.unit && (
                            <span className="ml-1 text-[11px] font-normal text-[#5F6368]">
                              {i.unit}
                            </span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-3 py-2 text-right font-semibold text-[#137333] tabular-nums">
                          {inr(stockVal)}
                        </td>

                        <td className="whitespace-nowrap px-3 py-2">
                          <span
                            className={`inline-block rounded border px-1.5 py-0.5 text-[10.5px] font-semibold ${stateStyle[state]}`}
                          >
                            {stateLabel[state]}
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

      {/* Item Detail Drawer */}
      <StockDrawer item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
}