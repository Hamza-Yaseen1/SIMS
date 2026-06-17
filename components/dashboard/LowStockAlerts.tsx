"use client"

import { useMemo } from "react"
import { useProducts } from "@/lib/product-context"
import { cn } from "@/lib/utils"
import { AlertTriangle, Package } from "lucide-react"

const THRESHOLD = 10

export default function LowStockAlerts() {
  const { products } = useProducts()

  const lowStockItems = useMemo(
    () =>
      products
        .filter((p) => p.stock <= THRESHOLD)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 6),
    [products]
  )

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">Low Stock Alerts</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Products below restock threshold</p>
        </div>
        {lowStockItems.length > 0 && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-red-600 bg-red-50 px-2 py-1 rounded-full">
            <AlertTriangle className="h-3.5 w-3.5" />
            {lowStockItems.length} items
          </div>
        )}
      </div>
      {lowStockItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 mb-2">
            <Package className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="text-sm font-medium text-zinc-900">All stocked up</p>
          <p className="text-xs text-zinc-500 mt-1">
            No products are below the threshold.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-zinc-100">
          {lowStockItems.map((product) => {
            const percentage = Math.round((product.stock / THRESHOLD) * 100)
            const isCritical = product.stock <= 3
            return (
              <div key={product.id} className="px-5 py-3 flex items-center gap-3 hover:bg-zinc-50/50 transition-colors">
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg shrink-0",
                    isCritical ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"
                  )}
                >
                  <Package className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-zinc-900 truncate">{product.name}</p>
                  <p className="text-xs text-zinc-500">{product.category}</p>
                </div>
                <div className="text-right">
                  <p className={cn("text-sm font-semibold", isCritical ? "text-red-600" : "text-amber-600")}>
                    {product.stock}
                  </p>
                  <p className="text-xs text-zinc-400">
                    / {THRESHOLD}
                  </p>
                </div>
                <div className="w-16 sm:w-24">
                  <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        isCritical ? "bg-red-500" : "bg-amber-500"
                      )}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
