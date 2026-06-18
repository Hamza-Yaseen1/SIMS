"use client"

import { useState, useMemo, useCallback } from "react"
import Link from "next/link"
import Sidebar from "@/components/dashboard/Sidebar"
import Header from "@/components/dashboard/Header"
import { ToastProvider, useToast } from "@/components/products/Toast"
import { ProductProvider, useProducts } from "@/lib/product-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import { cn } from "@/lib/utils"
import {
  AlertTriangle,
  Package,
  Search,
  Edit,
  RefreshCw,
  CheckCircle,
  SlidersHorizontal,
} from "lucide-react"

const thresholdOptions = [
  { value: 10, label: "10 units" },
  { value: 20, label: "20 units" },
  { value: 50, label: "50 units" },
]

function getStockColor(stock: number, threshold: number): { bg: string; text: string; dot: string; label: string } {
  const ratio = stock / threshold
  if (ratio <= 0.3) {
    return {
      bg: "bg-red-50",
      text: "text-red-700",
      dot: "bg-red-500",
      label: "Critical",
    }
  }
  if (ratio <= 0.6) {
    return {
      bg: "bg-orange-50",
      text: "text-orange-700",
      dot: "bg-orange-400",
      label: "Low",
    }
  }
  return {
    bg: "bg-amber-50",
    text: "text-amber-700",
    dot: "bg-amber-400",
    label: "Running Low",
  }
}

function LowStockContent() {
  const { products, updateProduct } = useProducts()
  const { showToast } = useToast()
  const [search, setSearch] = useState("")
  const [threshold, setThreshold] = useState(10)

  const lowStockProducts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return products
      .filter((p) => p.stock <= threshold)
      .filter((p) => !q || p.name.toLowerCase().includes(q))
      .sort((a, b) => a.stock - b.stock)
  }, [products, threshold, search])

  const handleMarkReordered = useCallback(
    (productId: number, productName: string) => {
      updateProduct(productId, { stock: threshold * 2 })
      showToast(`"${productName}" stock updated to ${threshold * 2} units`, "success")
    },
    [updateProduct, threshold, showToast]
  )

  return (
    <div className="flex h-screen bg-zinc-50">
      <Sidebar forceActive="/products" />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="space-y-6">
            {/* Title */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-zinc-900">Low Stock Alert</h1>
                <p className="text-sm text-zinc-500 mt-0.5">Products that need attention.</p>
              </div>
              {lowStockProducts.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs font-medium text-red-600 bg-red-50 px-3 py-1.5 rounded-full">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {lowStockProducts.length} product{lowStockProducts.length > 1 ? "s" : ""}
                </div>
              )}
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
              <div className="flex flex-1 gap-3 w-full sm:max-w-md">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-9 pr-4 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
                  />
                </div>
              </div>
              <div className="relative">
                <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                <select
                  value={threshold}
                  onChange={(e) => setThreshold(Number(e.target.value))}
                  className="pl-9 pr-8 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors appearance-none cursor-pointer"
                >
                  {thresholdOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      Below {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Empty State */}
            {lowStockProducts.length === 0 && (
              <div className="flex flex-col items-center justify-center py-20 px-4">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 mb-5">
                  <CheckCircle className="h-10 w-10 text-emerald-500" />
                </div>
                <p className="text-lg font-semibold text-zinc-900">All stocked up!</p>
                <p className="text-sm text-zinc-500 mt-1 mb-2 text-center max-w-sm">
                  {search
                    ? "No low-stock products match your search."
                    : `No products are below the threshold of ${threshold} units.`}
                </p>
                {!search && (
                  <p className="text-xs text-zinc-400">
                    Try increasing the threshold to see more products.
                  </p>
                )}
              </div>
            )}

            {/* Product Grid */}
            {lowStockProducts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {lowStockProducts.map((product) => {
                  const stockColor = getStockColor(product.stock, threshold)
                  const suggestedOrder = Math.max(threshold, threshold * 2 - product.stock)

                  return (
                    <div
                      key={product.id}
                      className={cn(
                        "rounded-xl border bg-white shadow-sm transition-all hover:shadow-md overflow-hidden",
                        stockColor.bg.replace("bg-", "border-").replace("-50", "-200")
                      )}
                    >
                      {/* Top accent bar */}
                      <div className={cn("h-1.5 w-full", stockColor.dot.replace("bg-", "bg-"))} />

                      <div className="p-5">
                        <div className="flex items-start gap-3 mb-4">
                          <div
                            className={cn(
                              "flex h-10 w-10 items-center justify-center rounded-lg shrink-0",
                              stockColor.bg
                            )}
                          >
                            <Package className={cn("h-5 w-5", stockColor.text)} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-zinc-900 truncate">
                              {product.name}
                            </p>
                            <p className="text-xs text-zinc-500 mt-0.5">{product.category}</p>
                          </div>
                          <div
                            className={cn(
                              "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium",
                              stockColor.bg,
                              stockColor.text
                            )}
                          >
                            <span className={cn("h-1.5 w-1.5 rounded-full", stockColor.dot)} />
                            {stockColor.label}
                          </div>
                        </div>

                        {/* Stock Display */}
                        <div className="mb-4">
                          <div className="flex items-end justify-between mb-1.5">
                            <span className="text-xs text-zinc-500">Current Stock</span>
                            <span
                              className={cn(
                                "text-2xl font-bold tabular-nums",
                                stockColor.text
                              )}
                            >
                              {product.stock}
                            </span>
                          </div>
                          <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
                            <div
                              className={cn("h-full rounded-full transition-all", stockColor.dot)}
                              style={{
                                width: `${Math.min((product.stock / threshold) * 100, 100)}%`,
                              }}
                            />
                          </div>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs text-zinc-400">Threshold: {threshold}</span>
                            <span className="text-xs text-zinc-400">
                              <span className="font-medium">{product.stock}</span> / {threshold}
                            </span>
                          </div>
                        </div>

                        {/* Reorder Suggestion */}
                        <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-zinc-50 border border-zinc-100 mb-4">
                          <RefreshCw className="h-4 w-4 text-zinc-400 shrink-0" />
                          <p className="text-xs text-zinc-600">
                            Suggested reorder:{" "}
                            <span className="font-semibold text-zinc-900">{suggestedOrder} units</span>
                          </p>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/products/edit/${product.id}`}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                          >
                            <Edit className="h-3.5 w-3.5" />
                            Edit
                          </Link>
                          <button
                            onClick={() => handleMarkReordered(product.id, product.name)}
                            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            Mark Reordered
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Summary */}
            {lowStockProducts.length > 0 && (
              <div className="text-center">
                <p className="text-xs text-zinc-400">
                  Showing {lowStockProducts.length} product{lowStockProducts.length > 1 ? "s" : ""}{" "}
                  with stock at or below {threshold} units.
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default function LowStockPage() {
  return (
    <SidebarProvider>
      <ToastProvider>
        <ProductProvider>
          <LowStockContent />
        </ProductProvider>
      </ToastProvider>
    </SidebarProvider>
  )
}
