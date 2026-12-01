"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import {
  AlertCircle,
  Boxes,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap" });

interface Product {
  id: string;
  image?: string;
  title: string;
  price: number;
  stock?: number;
  type?: "Product" | "Kit" | string;
}

const formatINR = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(Number.isFinite(amount) ? amount : 0);

export default function ProductPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter & Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "Product" | "Kit">("all");

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token =
        localStorage.getItem("aptro_token") ||
        sessionStorage.getItem("aptro_token");
      const uid =
        localStorage.getItem("aptro_uid") ||
        sessionStorage.getItem("aptro_uid");

      if (!token || !uid) {
        throw new Error("Authentication missing. Please log in again.");
      }

      const res = await fetch(`/api/business/${uid}/inventory`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("aptro_token");
        sessionStorage.removeItem("aptro_token");
        throw new Error("Session expired. Please sign in again.");
      }

      if (!res.ok) {
        throw new Error(`Failed to fetch products (Status: ${res.status})`);
      }

      const payload = await res.json();
      const rawProducts = payload?.data?.products;

      if (!rawProducts || typeof rawProducts !== "object") {
        setProducts([]);
        return;
      }

      const normalizedArray: Product[] = Object.keys(rawProducts).map((key) => {
        const item = rawProducts[key] || {};

        if (item.type === "Kit" && item.kitDetails) {
          const kitPrice = Number(
            item.kitDetails.selling_price ?? item.kitDetails.sellingPrice ?? 0
          );
          return {
            id: key,
            title: item.kitDetails.kitName || item.name || "Untitled Kit",
            price: Number.isFinite(kitPrice) ? kitPrice : 0,
            stock: Number(item.stock ?? 0),
            image: item.kitDetails.image || item.image || "",
            type: "Kit",
          };
        }

        const stdPrice = Number(item.sellingPrice ?? item.price ?? 0);
        return {
          id: key,
          title: item.name || item.title || "Untitled Product",
          price: Number.isFinite(stdPrice) ? stdPrice : 0,
          stock: Number(item.stock ?? 0),
          image: item.image || "",
          type: "Product",
        };
      });

      setProducts(normalizedArray);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (typeFilter !== "all" && p.type !== typeFilter) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        String(p.id).toLowerCase().includes(q)
      );
    });
  }, [products, searchQuery, typeFilter]);

  const counts = useMemo(() => {
    let kits = 0;
    let lowStock = 0;
    products.forEach((p) => {
      if (p.type === "Kit") kits++;
      if (typeof p.stock === "number" && p.stock <= 5) lowStock++;
    });
    return { total: products.length, kits, lowStock };
  }, [products]);

  if (loading) {
    return (
      <div className={`min-h-screen bg-[#F8F9FA] p-4 sm:p-6 ${jakarta.className}`}>
        <div className="mx-auto max-w-6xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-7 w-40 animate-pulse rounded-lg bg-[#E8EAED]" />
            <div className="h-9 w-32 animate-pulse rounded-lg bg-[#E8EAED]" />
          </div>
          <div className="overflow-hidden rounded-xl border border-[#DADCE0] bg-white">
            {[0, 1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="flex items-center justify-between border-b border-[#E8EAED] px-4 py-3 last:border-b-0"
              >
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 animate-pulse rounded-lg bg-[#F1F3F4]" />
                  <div className="space-y-1.5">
                    <div className="h-3.5 w-44 animate-pulse rounded bg-[#E8EAED]" />
                    <div className="h-2.5 w-24 animate-pulse rounded bg-[#F1F3F4]" />
                  </div>
                </div>
                <div className="h-5 w-16 animate-pulse rounded-full bg-[#E8EAED]" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`min-h-screen bg-[#F8F9FA] p-4 sm:p-6 ${jakarta.className}`}>
        <div className="mx-auto max-w-xl rounded-xl border border-[#FAD2CF] bg-white p-5 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#FCE8E6] text-[#C5221F]">
              <AlertCircle size={18} />
            </div>
            <div className="flex-1">
              <h2 className="text-[15px] font-semibold text-[#1F1F1F]">
                Could not load inventory
              </h2>
              <p className="mt-1 text-[13px] text-[#5F6368]">{error}</p>
              <button
                type="button"
                onClick={loadProducts}
                className="mt-3.5 inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1A73E8] px-3.5 text-[12.5px] font-medium text-white transition-colors hover:bg-[#1557B0]"
              >
                <RefreshCw size={13} />
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-[#F8F9FA] text-[#1F1F1F] ${jakarta.className}`}
    >
      <div className="mx-auto max-w-6xl p-4 sm:p-6">
        {/* Header */}
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-[20px] font-semibold tracking-tight text-[#1F1F1F]">
                Products &amp; Kits
              </h1>
              <span className="rounded-full border border-[#DADCE0] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#5F6368] tabular-nums">
                {counts.total} items
              </span>
            </div>
            <p className="mt-0.5 text-[12.5px] text-[#5F6368]">
              Manage catalog prices, stock levels, and combo kits.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadProducts}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#DADCE0] bg-white px-3 text-[12.5px] font-medium text-[#1F1F1F] transition-colors hover:bg-[#F1F3F4]"
            >
              <RefreshCw size={13} className="text-[#5F6368]" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#1A73E8] px-3.5 text-[12.5px] font-medium text-white transition-colors hover:bg-[#1557B0]"
            >
              <Plus size={14} />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="mb-3 flex flex-col justify-between gap-2.5 rounded-xl border border-[#DADCE0] bg-white p-2.5 shadow-2xs sm:flex-row sm:items-center">
          <div className="flex items-center gap-1 rounded-lg border border-[#E8EAED] bg-[#F8F9FA] p-0.5">
            {(
              [
                { id: "all", label: "All", count: counts.total },
                {
                  id: "Product",
                  label: "Products",
                  count: counts.total - counts.kits,
                },
                { id: "Kit", label: "Kits", count: counts.kits },
              ] as const
            ).map((tab) => {
              const active = typeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTypeFilter(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                    active
                      ? "bg-white font-semibold text-[#1A73E8] shadow-2xs"
                      : "text-[#5F6368] hover:text-[#1F1F1F]"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="rounded-full bg-[#E8EAED] px-1.5 text-[10.5px] text-[#5F6368] tabular-nums">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={14}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#80868B]"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search product name or SKU ID..."
              className="h-8 w-full rounded-lg border border-[#DADCE0] bg-[#F8F9FA] pl-8 pr-3 text-[12.5px] text-[#1F1F1F] placeholder:text-[#80868B] focus:border-[#1A73E8] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1A73E8]/15"
            />
          </div>
        </div>

        {/* Table Card */}
        <div className="overflow-hidden rounded-xl border border-[#DADCE0] bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-[12.5px]">
              <thead className="border-b border-[#DADCE0] bg-[#F8F9FA] text-[10.5px] font-bold uppercase tracking-wider text-[#5F6368]">
                <tr>
                  <th className="px-4 py-2.5">Item</th>
                  <th className="px-4 py-2.5">Type</th>
                  <th className="px-4 py-2.5 text-right">Stock</th>
                  <th className="px-4 py-2.5 text-right">Selling Price</th>
                  <th className="px-4 py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8EAED]">
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-[#5F6368]"
                    >
                      <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#F1F3F4] text-[#5F6368]">
                        <Package size={18} />
                      </div>
                      <p className="text-[13.5px] font-medium text-[#1F1F1F]">
                        No matching products found
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#5F6368]">
                        Try clearing your search or switching the category filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const isLowStock =
                      typeof product.stock === "number" && product.stock <= 5;
                    return (
                      <tr
                        key={product.id}
                        className="transition-colors hover:bg-[#F8FAFD]"
                      >
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E8EAED] bg-[#F8F9FA]">
                              {product.image ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                  src={product.image}
                                  alt={product.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Boxes size={17} className="text-[#80868B]" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="truncate font-semibold text-[#1F1F1F]">
                                {product.title}
                              </div>
                              <div className="truncate font-mono text-[11px] text-[#5F6368]">
                                {product.id}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5">
                          <span
                            className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-semibold ${
                              product.type === "Kit"
                                ? "border-[#D2E3FC] bg-[#E8F0FE] text-[#1967D2]"
                                : "border-[#DADCE0] bg-[#F1F3F4] text-[#444746]"
                            }`}
                          >
                            {product.type || "Product"}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">
                          {typeof product.stock === "number" ? (
                            <span
                              className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                product.stock <= 0
                                  ? "bg-[#FCE8E6] text-[#C5221F]"
                                  : isLowStock
                                  ? "bg-[#FEF7E0] text-[#B06000]"
                                  : "bg-[#F1F3F4] text-[#1F1F1F]"
                              }`}
                            >
                              {product.stock} in stock
                            </span>
                          ) : (
                            <span className="text-[#80868B]">—</span>
                          )}
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums">
                          <span className="inline-flex rounded-md border border-[#CEEAD6] bg-[#E6F4EA] px-2.5 py-0.5 text-[12.5px] font-bold text-[#137333]">
                            {formatINR(product.price)}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-4 py-2.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Edit ${product.title}`}
                              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-[#1A73E8] transition-colors hover:bg-[#E8F0FE]"
                            >
                              <Pencil size={13} />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${product.title}`}
                              className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-[#C5221F] transition-colors hover:bg-[#FCE8E6]"
                            >
                              <Trash2 size={13} />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}