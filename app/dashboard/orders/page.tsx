"use client";

import { useState, useEffect, useMemo } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
    Search,
    Download,
    Plus,
    MoreVertical,
    Eye,
    AlertCircle,
    ShoppingCart,
    IndianRupee,
    Clock,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    X,
    RotateCcw,
    ArrowUpDown,
    FileText,
    Building2,
    Calendar,
    CreditCard
} from "lucide-react";
import Link from "next/link";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

// --- TYPES ---
interface OrderSummary {
    billTotal?: number;
    gstAmount?: number;
    discount?: number;
    shipping?: number;
    finalTotal?: number;
}

interface Order {
    orderKey: string;
    orderId: string | number;
    date?: string;
    time?: string;
    createdAt?: string;
    status: string;
    paymentStatus?: string;
    orderType?: string;
    summary?: OrderSummary;
    vendor?: { name?: string; company?: string };
    customer?: { name?: string; company?: string };
}

const ITEMS_PER_PAGE = 10;

const STATUS_TABS = [
    { id: "all", label: "All Orders" },
    { id: "pending", label: "Pending" },
    { id: "processing", label: "Processing" },
    { id: "shipped", label: "Shipped" },
    { id: "delivered", label: "Delivered" },
    { id: "cancelled", label: "Cancelled" },
];

// --- UTILS ---
const formatCurrency = (amount?: number) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(amount || 0);
};

const formatDate = (dateStr?: string, createdAt?: string) => {
    if (dateStr) return dateStr;
    if (createdAt) {
        const d = new Date(createdAt);
        if (!isNaN(d.getTime())) {
            return d.toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
            });
        }
    }
    return "N/A";
};

const getStatusBadge = (status: string) => {
    const styles: Record<string, { badge: string; dot: string }> = {
        pending: {
            badge: "bg-amber-50 text-amber-800 border-amber-200/80",
            dot: "bg-amber-500",
        },
        processing: {
            badge: "bg-blue-50 text-blue-700 border-blue-200/80",
            dot: "bg-blue-500",
        },
        shipped: {
            badge: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
            dot: "bg-indigo-500",
        },
        delivered: {
            badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
            dot: "bg-emerald-500",
        },
        cancelled: {
            badge: "bg-red-50 text-red-700 border-red-200/80",
            dot: "bg-red-500",
        },
    };
    const normalized = status?.toLowerCase() || "";
    const current = styles[normalized] || {
        badge: "bg-gray-50 text-gray-700 border-gray-200",
        dot: "bg-gray-400",
    };

    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${current.badge}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
            {status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown"}
        </span>
    );
};

const getPaymentBadge = (status: string) => {
    const normalized = status?.toLowerCase() || "";
    if (normalized === "paid") {
        return (
            <span className="inline-flex items-center text-[11px] font-semibold text-[#137333] bg-[#E6F4EA] px-2 py-0.5 rounded-md border border-[#CEEAD6]">
                Paid
            </span>
        );
    }
    if (normalized === "unpaid" || normalized === "pending") {
        return (
            <span className="inline-flex items-center text-[11px] font-semibold text-[#C5221F] bg-[#FCE8E6] px-2 py-0.5 rounded-md border border-[#FAD2CF]">
                Unpaid
            </span>
        );
    }
    return (
        <span className="inline-flex items-center text-[11px] font-medium text-[#5F6368] bg-[#F1F3F4] px-2 py-0.5 rounded-md border border-[#DADCE0]">
            {status || "N/A"}
        </span>
    );
};

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

    // Filtering, Sorting & Pagination States
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [paymentFilter, setPaymentFilter] = useState("all");
    const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
    const [currentPage, setCurrentPage] = useState(1);

    // Quick-View Drawer & Dropdown State
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [openMenuKey, setOpenMenuKey] = useState<string | null>(null);

    // Fetch Data
    const fetchOrders = async () => {
        setIsLoading(true);
        setError("");
        try {
            const token = localStorage.getItem("aptro_token");
            const uid = localStorage.getItem("aptro_uid");
            if (!token || !uid) {
                window.location.href = "/login";
                return;
            }

            const res = await fetch(`/api/business/${uid}/orders`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.status === 401 || res.status === 403) {
                localStorage.removeItem("aptro_token");
                localStorage.removeItem("aptro_uid");
                window.location.href = "/login";
                return;
            }

            const json = await res.json();
            if (!res.ok || !json?.success) {
                throw new Error(json?.message || "Failed to fetch orders");
            }
            setOrders(json.data || []);
        } catch (err: any) {
            setError(err?.message || "Could not load orders. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // Calculate Dashboard Metrics & Tab Counts
    const metrics = useMemo(() => {
        let totalRevenue = 0;
        const counts: Record<string, number> = {
            all: orders.length,
            pending: 0,
            processing: 0,
            shipped: 0,
            delivered: 0,
            cancelled: 0,
        };

        orders.forEach((order) => {
            totalRevenue += order.summary?.finalTotal || order.summary?.billTotal || 0;
            const st = order.status?.toLowerCase();
            if (st && counts[st] !== undefined) {
                counts[st]++;
            }
        });

        return {
            totalOrders: orders.length,
            totalRevenue,
            pendingCount: counts.pending,
            deliveredCount: counts.delivered,
            counts,
        };
    }, [orders]);

    // Filter & Sort Logic
    const filteredOrders = useMemo(() => {
        return orders
            .filter((order) => {
                const entityName =
                    order.vendor?.name ||
                    order.customer?.name ||
                    order.vendor?.company ||
                    order.customer?.company ||
                    "";
                const orderIdStr = String(order.orderId || "");
                const query = searchTerm.toLowerCase().trim();

                const matchesSearch =
                    !query ||
                    orderIdStr.toLowerCase().includes(query) ||
                    entityName.toLowerCase().includes(query) ||
                    (order.orderType || "").toLowerCase().includes(query);

                const matchesStatus =
                    statusFilter === "all" ||
                    order.status?.toLowerCase() === statusFilter;

                const payNorm = order.paymentStatus?.toLowerCase() || "";
                const matchesPayment =
                    paymentFilter === "all" ||
                    (paymentFilter === "paid" && payNorm === "paid") ||
                    (paymentFilter === "unpaid" &&
                        (payNorm === "unpaid" || payNorm === "pending"));

                return matchesSearch && matchesStatus && matchesPayment;
            })
            .sort((a, b) => {
                const amtA = a.summary?.finalTotal || a.summary?.billTotal || 0;
                const amtB = b.summary?.finalTotal || b.summary?.billTotal || 0;
                return sortOrder === "desc" ? amtB - amtA : amtA - amtB;
            });
    }, [orders, searchTerm, statusFilter, paymentFilter, sortOrder]);

    // Reset page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, statusFilter, paymentFilter]);

    // Pagination Logic
    const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ITEMS_PER_PAGE));
    const paginatedOrders = filteredOrders.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
    );

    const hasActiveFilters =
        searchTerm !== "" || statusFilter !== "all" || paymentFilter !== "all";

    const resetFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
        setPaymentFilter("all");
    };

    // Export Filtered CSV
    const handleExportCSV = () => {
        if (filteredOrders.length === 0) return;
        const headers = ["Order ID", "Type", "Party Name", "Company", "Date", "Total (INR)", "Payment", "Status"];
        const rows = filteredOrders.map((o) => [
            o.orderId || "",
            o.orderType || "",
            `"${(o.vendor?.name || o.customer?.name || "Unknown").replace(/"/g, '""')}"`,
            `"${(o.vendor?.company || o.customer?.company || "").replace(/"/g, '""')}"`,
            formatDate(o.date, o.createdAt),
            o.summary?.finalTotal || o.summary?.billTotal || 0,
            o.paymentStatus || "N/A",
            o.status || "Unknown",
        ]);

        const csvContent =
            "data:text/csv;charset=utf-8," +
            [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `orders_export_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div
            className={`fade-in flex flex-col min-h-[calc(100vh-110px)] lg:h-[calc(100vh-110px)] ${jakarta.className}`}
            onClick={() => openMenuKey && setOpenMenuKey(null)}
        >
            {/* --- HEADER --- */}
            <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                <div>
                    <h2 className="text-[22px] font-semibold text-[#1F1F1F] tracking-tight">
                        Orders
                    </h2>
                    <p className="text-[12.5px] text-[#5F6368] mt-0.5">
                        Track purchases, manage fulfillment status, and monitor incoming revenue.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleExportCSV}
                        disabled={filteredOrders.length === 0}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 bg-white border border-[#DADCE0] rounded-lg text-[12.5px] font-medium text-[#1F1F1F] hover:bg-[#F8F9FA] active:bg-[#F1F3F4] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-2xs"
                    >
                        <Download size={14} className="text-[#5F6368]" />
                        Export CSV
                    </button>
                    <Link
                        href="/dashboard/orders/new"
                        className="inline-flex items-center gap-1.5 h-9 px-4 bg-[#1A73E8] rounded-lg text-[12.5px] font-medium text-white hover:bg-[#1557B0] active:bg-[#174EA6] transition-all shadow-xs"
                    >
                        <Plus size={15} strokeWidth={2.2} />
                        Create Order
                    </Link>
                </div>
            </div>

            {/* --- INTERACTIVE KPI CARDS --- */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4 shrink-0">
                <button
                    type="button"
                    onClick={() => setStatusFilter("all")}
                    className={`text-left bg-white border rounded-xl p-3.5 transition-all flex items-center gap-3.5 ${
                        statusFilter === "all"
                            ? "border-[#1A73E8] ring-1 ring-[#1A73E8]/20 shadow-xs"
                            : "border-[#DADCE0] hover:border-[#BDC1C6] shadow-2xs"
                    }`}
                >
                    <div className="w-10 h-10 rounded-xl bg-[#E8F0FE] flex items-center justify-center shrink-0">
                        <ShoppingCart size={18} className="text-[#1A73E8]" />
                    </div>
                    <div>
                        <p className="text-[12px] font-medium text-[#5F6368]">Total Orders</p>
                        <p className="text-[19px] font-bold text-[#1F1F1F] leading-tight tabular-nums mt-0.5">
                            {metrics.totalOrders}
                        </p>
                    </div>
                </button>

                <div className="bg-white border border-[#DADCE0] rounded-xl p-3.5 shadow-2xs flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#E6F4EA] flex items-center justify-center shrink-0">
                        <IndianRupee size={18} className="text-[#188038]" />
                    </div>
                    <div>
                        <p className="text-[12px] font-medium text-[#5F6368]">Total Volume</p>
                        <p className="text-[19px] font-bold text-[#1F1F1F] leading-tight tabular-nums mt-0.5">
                            {formatCurrency(metrics.totalRevenue)}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setStatusFilter(statusFilter === "pending" ? "all" : "pending")}
                    className={`text-left bg-white border rounded-xl p-3.5 transition-all flex items-center gap-3.5 ${
                        statusFilter === "pending"
                            ? "border-amber-500 ring-1 ring-amber-500/20 shadow-xs"
                            : "border-[#DADCE0] hover:border-[#BDC1C6] shadow-2xs"
                    }`}
                >
                    <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                        <Clock size={18} className="text-amber-600" />
                    </div>
                    <div>
                        <p className="text-[12px] font-medium text-[#5F6368]">Pending Action</p>
                        <p className="text-[19px] font-bold text-[#1F1F1F] leading-tight tabular-nums mt-0.5">
                            {metrics.pendingCount}
                        </p>
                    </div>
                </button>

                <button
                    type="button"
                    onClick={() => setStatusFilter(statusFilter === "delivered" ? "all" : "delivered")}
                    className={`text-left bg-white border rounded-xl p-3.5 transition-all flex items-center gap-3.5 ${
                        statusFilter === "delivered"
                            ? "border-emerald-600 ring-1 ring-emerald-600/20 shadow-xs"
                            : "border-[#DADCE0] hover:border-[#BDC1C6] shadow-2xs"
                    }`}
                >
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
                        <CheckCircle2 size={18} className="text-emerald-600" />
                    </div>
                    <div>
                        <p className="text-[12px] font-medium text-[#5F6368]">Delivered</p>
                        <p className="text-[19px] font-bold text-[#1F1F1F] leading-tight tabular-nums mt-0.5">
                            {metrics.deliveredCount}
                        </p>
                    </div>
                </button>
            </div>

            {/* --- MAIN TABLE CARD --- */}
            <div className="flex-1 flex flex-col min-h-0 bg-white border border-[#DADCE0] rounded-xl shadow-2xs overflow-hidden">
                {/* Status Tabs Bar */}
                <div className="px-3 pt-2.5 border-b border-[#E8EAED] flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0 bg-[#F8F9FA]/60">
                    {STATUS_TABS.map((tab) => {
                        const isActive = statusFilter === tab.id;
                        const count = metrics.counts[tab.id] ?? 0;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setStatusFilter(tab.id)}
                                className={`inline-flex items-center gap-1.5 px-3 py-2 text-[12.5px] font-medium border-b-2 transition-all whitespace-nowrap ${
                                    isActive
                                        ? "border-[#1A73E8] text-[#1A73E8] font-semibold"
                                        : "border-transparent text-[#5F6368] hover:text-[#1F1F1F] hover:border-[#DADCE0]"
                                }`}
                            >
                                {tab.label}
                                <span
                                    className={`px-1.5 py-0.2 rounded-full text-[10.5px] tabular-nums ${
                                        isActive
                                            ? "bg-[#E8F0FE] text-[#1A73E8]"
                                            : "bg-[#E8EAED] text-[#5F6368]"
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search & Secondary Filters Toolbar */}
                <div className="p-3 border-b border-[#DADCE0] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0 bg-white">
                    <div className="relative flex-1 max-w-md">
                        <Search
                            size={14}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#80868B]"
                        />
                        <input
                            type="text"
                            placeholder="Search by Order ID, party name, or type..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-8 pr-8 py-1.5 bg-[#F8F9FA] border border-[#DADCE0] rounded-lg text-[12.5px] text-[#1F1F1F] placeholder:text-[#80868B] focus:outline-none focus:bg-white focus:border-[#1A73E8] focus:ring-2 focus:ring-[#1A73E8]/15 transition-all"
                        />
                        {searchTerm && (
                            <button
                                onClick={() => setSearchTerm("")}
                                aria-label="Clear search"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#80868B] hover:text-[#1F1F1F]"
                            >
                                <X size={13} />
                            </button>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <select
                            value={paymentFilter}
                            onChange={(e) => setPaymentFilter(e.target.value)}
                            className="h-8 px-2.5 bg-white border border-[#DADCE0] rounded-lg text-[12.5px] font-medium text-[#444746] focus:outline-none focus:border-[#1A73E8] cursor-pointer"
                        >
                            <option value="all">Payment: All</option>
                            <option value="paid">Payment: Paid</option>
                            <option value="unpaid">Payment: Unpaid</option>
                        </select>

                        {hasActiveFilters && (
                            <button
                                onClick={resetFilters}
                                className="inline-flex items-center gap-1 h-8 px-2.5 text-[12px] font-medium text-[#1A73E8] hover:bg-[#E8F0FE] rounded-lg transition-colors"
                            >
                                <RotateCcw size={12} />
                                Reset
                            </button>
                        )}
                    </div>
                </div>

                {/* Table Area */}
                <div className="flex-1 overflow-auto">
                    {isLoading ? (
                        /* Skeleton Loading Rows */
                        <table className="w-full text-left border-collapse min-w-[800px]">
                            <thead className="bg-[#F8F9FA] border-b border-[#DADCE0]">
                                <tr>
                                    {["Order ID", "Type", "Party Name", "Date", "Total", "Payment", "Status", "Action"].map((h) => (
                                        <th key={h} className="py-2.5 px-4 text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E8EAED]">
                                {Array.from({ length: 6 }).map((_, idx) => (
                                    <tr key={idx} className="animate-pulse">
                                        <td className="py-3.5 px-4"><div className="h-3.5 w-16 bg-gray-200 rounded" /></td>
                                        <td className="py-3.5 px-4"><div className="h-3.5 w-20 bg-gray-100 rounded" /></td>
                                        <td className="py-3.5 px-4">
                                            <div className="h-3.5 w-32 bg-gray-200 rounded mb-1" />
                                            <div className="h-2.5 w-20 bg-gray-100 rounded" />
                                        </td>
                                        <td className="py-3.5 px-4"><div className="h-3.5 w-24 bg-gray-100 rounded" /></td>
                                        <td className="py-3.5 px-4"><div className="h-3.5 w-16 bg-gray-200 rounded" /></td>
                                        <td className="py-3.5 px-4"><div className="h-5 w-14 bg-gray-100 rounded-md" /></td>
                                        <td className="py-3.5 px-4"><div className="h-5 w-20 bg-gray-200 rounded-full" /></td>
                                        <td className="py-3.5 px-4 text-right"><div className="h-6 w-12 bg-gray-100 rounded ml-auto" /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : error ? (
                        <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-4">
                            <div className="w-11 h-11 rounded-full bg-[#FCE8E6] flex items-center justify-center mb-3">
                                <AlertCircle size={22} className="text-[#D93025]" />
                            </div>
                            <p className="text-[#1F1F1F] font-semibold text-[14.5px]">
                                Unable to load orders
                            </p>
                            <p className="text-[#5F6368] text-[12.5px] max-w-sm mt-1 mb-4">
                                {error}
                            </p>
                            <button
                                onClick={fetchOrders}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-[#DADCE0] rounded-lg text-[12.5px] font-medium text-[#1F1F1F] hover:bg-[#F8F9FA]"
                            >
                                <RotateCcw size={13} />
                                Try Again
                            </button>
                        </div>
                    ) : filteredOrders.length === 0 ? (
                        <div className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-4">
                            <div className="w-11 h-11 rounded-full bg-[#F1F3F4] flex items-center justify-center mb-3">
                                <ShoppingCart size={20} className="text-[#5F6368]" />
                            </div>
                            <p className="text-[#1F1F1F] font-semibold text-[14px]">
                                {hasActiveFilters ? "No matching orders found" : "No orders yet"}
                            </p>
                            <p className="text-[#5F6368] text-[12.5px] max-w-xs mt-1 mb-4">
                                {hasActiveFilters
                                    ? "Try adjusting your search query or clearing active filters."
                                    : "Create your first order to start tracking inventory and revenue."}
                            </p>
                            {hasActiveFilters ? (
                                <button
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-[#DADCE0] rounded-lg text-[12.5px] font-medium text-[#1F1F1F] hover:bg-[#F8F9FA]"
                                >
                                    Clear All Filters
                                </button>
                            ) : (
                                <Link
                                    href="/dashboard/orders/new"
                                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1A73E8] rounded-lg text-[12.5px] font-medium text-white hover:bg-[#1557B0]"
                                >
                                    <Plus size={14} />
                                    Create Order
                                </Link>
                            )}
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse min-w-[820px] relative">
                            <thead className="sticky top-0 bg-[#F8F9FA] shadow-[0_1px_0_#DADCE0] z-10">
                                <tr>
                                    <th className="py-2.5 px-4 text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                                        Order ID
                                    </th>
                                    <th className="py-2.5 px-4 text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                                        Type
                                    </th>
                                    <th className="py-2.5 px-4 text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                                        Party / Company
                                    </th>
                                    <th className="py-2.5 px-4 text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                                        Date
                                    </th>
                                    <th className="py-2.5 px-4 text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setSortOrder((prev) =>
                                                    prev === "desc" ? "asc" : "desc"
                                                )
                                            }
                                            className="inline-flex items-center gap-1 hover:text-[#1F1F1F] transition-colors"
                                        >
                                            Total
                                            <ArrowUpDown size={11} />
                                        </button>
                                    </th>
                                    <th className="py-2.5 px-4 text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                                        Payment
                                    </th>
                                    <th className="py-2.5 px-4 text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                                        Status
                                    </th>
                                    <th className="py-2.5 px-4 text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368] text-right">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E8EAED]">
                                {paginatedOrders.map((order, index) => {
                                    const uniqueKey = order.orderKey || `order-${index}`;
                                    const partyName =
                                        order.vendor?.name ||
                                        order.customer?.name ||
                                        "Unknown Party";
                                    const companyName =
                                        order.vendor?.company || order.customer?.company;
                                    const totalAmount =
                                        order.summary?.finalTotal ||
                                        order.summary?.billTotal ||
                                        0;

                                    return (
                                        <tr
                                            key={uniqueKey}
                                            onClick={() => setSelectedOrder(order)}
                                            className="group hover:bg-[#F8FAFD] transition-colors cursor-pointer"
                                        >
                                            <td className="py-3 px-4 text-[12.5px] font-semibold text-[#1A73E8] group-hover:underline tabular-nums">
                                                #{order.orderId || "N/A"}
                                            </td>
                                            <td className="py-3 px-4 text-[12px] text-[#5F6368]">
                                                <span className="px-2 py-0.5 bg-[#F1F3F4] rounded text-[#444746] font-medium">
                                                    {order.orderType || "Standard"}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 max-w-[200px]">
                                                <div className="text-[12.5px] font-medium text-[#1F1F1F] truncate">
                                                    {partyName}
                                                </div>
                                                {companyName && (
                                                    <div className="text-[11px] text-[#5F6368] truncate">
                                                        {companyName}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="py-3 px-4 text-[12.5px] text-[#5F6368] whitespace-nowrap">
                                                {formatDate(order.date, order.createdAt)}
                                            </td>
                                            <td className="py-3 px-4 text-[12.5px] font-semibold text-[#1F1F1F] tabular-nums whitespace-nowrap">
                                                {formatCurrency(totalAmount)}
                                            </td>
                                            <td className="py-3 px-4">
                                                {getPaymentBadge(order.paymentStatus || "")}
                                            </td>
                                            <td className="py-3 px-4">
                                                {getStatusBadge(order.status)}
                                            </td>
                                            <td
                                                className="py-3 px-4 text-right relative"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <div className="inline-flex items-center justify-end gap-1">
                                                    <button
                                                        onClick={() => setSelectedOrder(order)}
                                                        title="Quick View"
                                                        className="p-1.5 rounded-md text-[#5F6368] hover:bg-[#E8F0FE] hover:text-[#1A73E8] transition-colors"
                                                    >
                                                        <Eye size={15} />
                                                    </button>
                                                    <div className="relative">
                                                        <button
                                                            onClick={() =>
                                                                setOpenMenuKey(
                                                                    openMenuKey === uniqueKey
                                                                        ? null
                                                                        : uniqueKey
                                                                )
                                                            }
                                                            title="More options"
                                                            className="p-1.5 rounded-md text-[#5F6368] hover:bg-[#F1F3F4] transition-colors"
                                                        >
                                                            <MoreVertical size={15} />
                                                        </button>

                                                        {openMenuKey === uniqueKey && (
                                                            <div className="absolute right-0 mt-1 w-40 bg-white border border-[#DADCE0] rounded-lg shadow-lg py-1 z-30 text-left">
                                                                <button
                                                                    onClick={() => {
                                                                        setSelectedOrder(order);
                                                                        setOpenMenuKey(null);
                                                                    }}
                                                                    className="w-full px-3 py-1.5 text-[12px] text-[#1F1F1F] hover:bg-[#F8F9FA] flex items-center gap-2"
                                                                >
                                                                    <Eye size={13} className="text-[#5F6368]" />
                                                                    View Summary
                                                                </button>
                                                                <Link
                                                                    href={`/dashboard/orders/${order.orderId}`}
                                                                    className="w-full px-3 py-1.5 text-[12px] text-[#1F1F1F] hover:bg-[#F8F9FA] flex items-center gap-2"
                                                                >
                                                                    <FileText size={13} className="text-[#5F6368]" />
                                                                    Full Details
                                                                </Link>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* --- PAGINATION FOOTER --- */}
                {!isLoading && !error && filteredOrders.length > 0 && (
                    <div className="px-4 py-2.5 border-t border-[#DADCE0] flex flex-col sm:flex-row items-center justify-between gap-2 bg-[#F8F9FA] shrink-0">
                        <span className="text-[12px] text-[#5F6368]">
                            Showing{" "}
                            <span className="font-semibold text-[#1F1F1F]">
                                {(currentPage - 1) * ITEMS_PER_PAGE + 1}
                            </span>{" "}
                            –{" "}
                            <span className="font-semibold text-[#1F1F1F]">
                                {Math.min(currentPage * ITEMS_PER_PAGE, filteredOrders.length)}
                            </span>{" "}
                            of{" "}
                            <span className="font-semibold text-[#1F1F1F]">
                                {filteredOrders.length}
                            </span>{" "}
                            orders
                        </span>
                        <div className="flex items-center gap-1.5">
                            <button
                                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="h-7 px-2 border border-[#DADCE0] bg-white rounded-md flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronLeft size={15} />
                            </button>
                            <span className="text-[12px] font-medium text-[#1F1F1F] px-2 tabular-nums">
                                Page {currentPage} of {totalPages}
                            </span>
                            <button
                                onClick={() =>
                                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                                }
                                disabled={currentPage === totalPages}
                                className="h-7 px-2 border border-[#DADCE0] bg-white rounded-md flex items-center justify-center text-[#5F6368] hover:bg-[#F1F3F4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                            >
                                <ChevronRight size={15} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* --- QUICK-VIEW SLIDE-OVER DRAWER --- */}
            {selectedOrder && (
                <div
                    className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] flex justify-end transition-opacity"
                    onClick={() => setSelectedOrder(null)}
                >
                    <div
                        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#DADCE0] flex flex-col justify-between animate-in slide-in-from-right duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="p-5 border-b border-[#E8EAED] flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <h3 className="text-[17px] font-bold text-[#1F1F1F]">
                                        Order #{selectedOrder.orderId}
                                    </h3>
                                    {getStatusBadge(selectedOrder.status)}
                                </div>
                                <p className="text-[12px] text-[#5F6368] mt-0.5">
                                    {selectedOrder.orderType || "Standard Order"}
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="p-1.5 rounded-lg text-[#5F6368] hover:bg-[#F1F3F4] transition-colors"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-5 overflow-y-auto flex-1 space-y-5">
                            {/* Party Info */}
                            <div className="bg-[#F8F9FA] rounded-xl p-3.5 border border-[#E8EAED] space-y-2.5">
                                <div className="flex items-start gap-2.5">
                                    <Building2 size={16} className="text-[#5F6368] mt-0.5 shrink-0" />
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5F6368]">
                                            Party Details
                                        </p>
                                        <p className="text-[13.5px] font-semibold text-[#1F1F1F]">
                                            {selectedOrder.vendor?.name ||
                                                selectedOrder.customer?.name ||
                                                "Unknown"}
                                        </p>
                                        {(selectedOrder.vendor?.company ||
                                            selectedOrder.customer?.company) && (
                                            <p className="text-[12px] text-[#5F6368]">
                                                {selectedOrder.vendor?.company ||
                                                    selectedOrder.customer?.company}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#E8EAED]">
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-[#5F6368]" />
                                        <div>
                                            <p className="text-[10.5px] text-[#5F6368]">Order Date</p>
                                            <p className="text-[12px] font-medium text-[#1F1F1F]">
                                                {formatDate(selectedOrder.date, selectedOrder.createdAt)}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <CreditCard size={14} className="text-[#5F6368]" />
                                        <div>
                                            <p className="text-[10.5px] text-[#5F6368]">Payment</p>
                                            <div className="mt-0.5">
                                                {getPaymentBadge(selectedOrder.paymentStatus || "")}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Financial Breakdown */}
                            <div>
                                <h4 className="text-[12px] font-bold uppercase tracking-wider text-[#5F6368] mb-2.5">
                                    Amount Summary
                                </h4>
                                <div className="border border-[#DADCE0] rounded-xl p-4 space-y-2.5 text-[13px]">
                                    <div className="flex justify-between text-[#5F6368]">
                                        <span>Bill Subtotal</span>
                                        <span className="tabular-nums font-medium text-[#1F1F1F]">
                                            {formatCurrency(selectedOrder.summary?.billTotal)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-[#5F6368]">
                                        <span>GST / Taxes</span>
                                        <span className="tabular-nums font-medium text-[#1F1F1F]">
                                            +{formatCurrency(selectedOrder.summary?.gstAmount)}
                                        </span>
                                    </div>
                                    <div className="flex justify-between text-[#5F6368]">
                                        <span>Shipping</span>
                                        <span className="tabular-nums font-medium text-[#1F1F1F]">
                                            +{formatCurrency(selectedOrder.summary?.shipping)}
                                        </span>
                                    </div>
                                    {(selectedOrder.summary?.discount ?? 0) > 0 && (
                                        <div className="flex justify-between text-[#188038]">
                                            <span>Discount</span>
                                            <span className="tabular-nums font-medium">
                                                -{formatCurrency(selectedOrder.summary?.discount)}
                                            </span>
                                        </div>
                                    )}
                                    <div className="pt-2.5 border-t border-[#E8EAED] flex justify-between items-center">
                                        <span className="font-semibold text-[#1F1F1F]">Final Total</span>
                                        <span className="text-[16px] font-bold text-[#1A73E8] tabular-nums">
                                            {formatCurrency(
                                                selectedOrder.summary?.finalTotal ||
                                                    selectedOrder.summary?.billTotal
                                            )}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t border-[#E8EAED] bg-[#F8F9FA] flex items-center justify-end gap-2">
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="px-4 py-2 bg-white border border-[#DADCE0] rounded-lg text-[12.5px] font-medium text-[#1F1F1F] hover:bg-[#F1F3F4]"
                            >
                                Close
                            </button>
                            <Link
                                href={`/dashboard/orders/${selectedOrder.orderId}`}
                                className="px-4 py-2 bg-[#1A73E8] rounded-lg text-[12.5px] font-medium text-white hover:bg-[#1557B0]"
                            >
                                Open Full Invoice
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}