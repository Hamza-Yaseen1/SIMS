"use client"

import { useState, useMemo } from "react"
import Link from "next/link"
import Sidebar from "@/components/dashboard/Sidebar"
import Header from "@/components/dashboard/Header"
import { ProductProvider, useProducts } from "@/lib/product-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import { cn } from "@/lib/utils"
import {
  Search,
  AlertTriangle,
  Clock,
  Package,
  Calendar,
  X,
  Edit,
} from "lucide-react"

type ExpiryFilter =
  | "all"
  | "expired"
  | "15days"
  | "1month"
  | "2months"
  | "3months"
  | "4months"

const filters: { key: ExpiryFilter; label: string }[] = [
  { key: "all", label: "All Expiring" },
  { key: "expired", label: "Expired" },
  { key: "15days", label: "Within 15 Days" },
  { key: "1month", label: "Within 1 Month" },
  { key: "2months", label: "Within 2 Months" },
  { key: "3months", label: "Within 3 Months" },
  { key: "4months", label: "Within 4 Months" },
]

function daysUntil(dateStr: string): number {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
}

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function ExpiringProductsContent() {
  const { products } = useProducts()
  const [searchQuery, setSearchQuery] = useState("")
  const [activeFilter, setActiveFilter] = useState<ExpiryFilter>("all")

  const filtered = useMemo(() => {
    let result = products.filter((p) => p.expiryDate)

    switch (activeFilter) {
      case "expired":
        result = result.filter((p) => daysUntil(p.expiryDate!) < 0)
        break
      case "15days":
        result = result.filter((p) => {
          const d = daysUntil(p.expiryDate!)
          return d >= 0 && d <= 15
        })
        break
      case "1month":
        result = result.filter((p) => {
          const d = daysUntil(p.expiryDate!)
          return d >= 0 && d <= 30
        })
        break
      case "2months":
        result = result.filter((p) => {
          const d = daysUntil(p.expiryDate!)
          return d >= 0 && d <= 60
        })
        break
      case "3months":
        result = result.filter((p) => {
          const d = daysUntil(p.expiryDate!)
          return d >= 0 && d <= 90
        })
        break
      case "4months":
        result = result.filter((p) => {
          const d = daysUntil(p.expiryDate!)
          return d >= 0 && d <= 120
        })
        break
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      result = result.filter((p) => p.name.toLowerCase().includes(q))
    }

    return result
  }, [products, activeFilter, searchQuery])

  const sorted = useMemo(
    () => [...filtered].sort((a, b) => daysUntil(a.expiryDate!) - daysUntil(b.expiryDate!)),
    [filtered]
  )

  return (
    <div className="flex h-screen bg-zinc-50">
      <Sidebar forceActive="/low-stock" />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="space-y-6">
            {/* Title */}
            <div>
              <h1 className="text-xl font-semibold text-zinc-900">Expiring Products</h1>
              <p className="text-sm text-zinc-500 mt-0.5">
                Track products approaching or past their expiry date.
              </p>
            </div>

            {/* Search + Filter Tabs */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-full pl-9 pr-9 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-400 hover:text-zinc-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {filters.map((f) => (
                  <button
                    key={f.key}
                    onClick={() => setActiveFilter(f.key)}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap",
                      activeFilter === f.key
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50 hover:text-zinc-900"
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Empty State */}
            {sorted.length === 0 && (
              <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
                <div className="flex flex-col items-center justify-center py-16 px-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-50 mb-4">
                    <Package className="h-8 w-8 text-zinc-300" />
                  </div>
                  <p className="text-base font-medium text-zinc-900">
                    {searchQuery ? "No matching products" : "No expiring products"}
                  </p>
                  <p className="text-sm text-zinc-500 mt-1 text-center max-w-xs">
                    {searchQuery
                      ? "Try a different search term."
                      : activeFilter === "all"
                        ? "No products have expiry dates set."
                        : "No products match the selected filter."}
                  </p>
                </div>
              </div>
            )}

            {/* Product Cards */}
            {sorted.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {sorted.map((product) => {
                  const d = daysUntil(product.expiryDate!)
                  const isExpired = d < 0
                  const isCritical = d >= 0 && d <= 15
                  const isWarning = d >= 16 && d <= 30
                  const isAttention = d >= 31 && d <= 90

                  const badgeColor = isExpired
                    ? "bg-red-100 text-red-700 border-red-200"
                    : isCritical
                      ? "bg-red-50 text-red-600 border-red-200"
                      : isWarning
                        ? "bg-orange-50 text-orange-600 border-orange-200"
                        : isAttention
                          ? "bg-amber-50 text-amber-600 border-amber-200"
                          : "bg-zinc-50 text-zinc-600 border-zinc-200"

                  const daysText = isExpired
                    ? `${Math.abs(d)} days ago`
                    : `${d} days remaining`

                  return (
                    <div
                      key={product.id}
                      className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm hover:shadow-md transition-all"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={cn(
                            "flex h-10 w-10 items-center justify-center rounded-lg shrink-0",
                            isExpired
                              ? "bg-red-100 text-red-600"
                              : isCritical
                                ? "bg-red-50 text-red-500"
                                : isWarning
                                  ? "bg-orange-50 text-orange-500"
                                  : "bg-amber-50 text-amber-500"
                          )}>
                            {isExpired || isCritical ? (
                              <AlertTriangle className="h-5 w-5" />
                            ) : (
                              <Clock className="h-5 w-5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-zinc-900 truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-zinc-500">{product.category}</p>
                          </div>
                        </div>
                        <span className={cn(
                          "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border shrink-0",
                          badgeColor
                        )}>
                          {isExpired && <AlertTriangle className="h-3 w-3" />}
                          {daysText}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="flex items-center gap-1.5 text-zinc-500">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Mfg: {product.manufacturingDate ? formatDate(product.manufacturingDate) : "—"}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-zinc-500">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            Exp: {formatDate(product.expiryDate!)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-100">
                        <div className="flex items-center gap-1.5">
                          <Package className="h-3.5 w-3.5 text-zinc-400" />
                          <span className="text-sm font-medium text-zinc-900">
                            Stock: {product.stock}
                          </span>
                        </div>
                        <Link
                          href={`/products/edit/${product.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
                        >
                          <Edit className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function ExpiringProductsPage() {
  return (
    <SidebarProvider>
      <ProductProvider>
        <ExpiringProductsContent />
      </ProductProvider>
    </SidebarProvider>
  )
}
