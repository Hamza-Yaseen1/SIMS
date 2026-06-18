"use client"

import { useMemo } from "react"
import { useSales } from "@/lib/sales-context"
import { cn } from "@/lib/utils"
import { ShoppingCart } from "lucide-react"

function formatDate(iso: string) {
  const d = new Date(iso)
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }) + " " + d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  })
}

export default function RecentSales() {
  const { sales } = useSales()

  const recent = useMemo(
    () =>
      [...sales]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5),
    [sales]
  )

  if (recent.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="px-5 py-4 border-b border-zinc-100">
          <h3 className="text-sm font-semibold text-zinc-900">Recent Sales</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Latest 5 transactions</p>
        </div>
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-50 mb-3">
            <ShoppingCart className="h-6 w-6 text-zinc-300" />
          </div>
          <p className="text-sm font-medium text-zinc-900">No sales yet</p>
          <p className="text-xs text-zinc-500 mt-1">
            Complete a sale from the POS to see it here.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div className="px-5 py-4 border-b border-zinc-100">
        <h3 className="text-sm font-semibold text-zinc-900">Recent Sales</h3>
        <p className="text-xs text-zinc-500 mt-0.5">Latest 5 transactions</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-100">
              <th className="text-left px-5 py-3 font-medium text-zinc-500 text-xs uppercase tracking-wider">Date</th>
              <th className="text-left px-5 py-3 font-medium text-zinc-500 text-xs uppercase tracking-wider">Customer</th>
              <th className="text-left px-5 py-3 font-medium text-zinc-500 text-xs uppercase tracking-wider hidden sm:table-cell">Items</th>
              <th className="text-right px-5 py-3 font-medium text-zinc-500 text-xs uppercase tracking-wider">Amount</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((sale, i) => (
              <tr
                key={sale.id}
                className={cn(
                  "border-b border-zinc-50 last:border-0 hover:bg-zinc-50/50 transition-colors",
                  i % 2 === 0 ? "bg-white" : "bg-zinc-50/30"
                )}
              >
                <td className="px-5 py-3 text-zinc-700 whitespace-nowrap text-xs">
                  {formatDate(sale.date)}
                </td>
                <td className="px-5 py-3 text-zinc-900 font-medium">
                  {sale.customerName}
                </td>
                <td className="px-5 py-3 text-zinc-700 hidden sm:table-cell">
                  {sale.items.map((item) => item.name).join(", ")}
                </td>
                <td className="px-5 py-3 text-zinc-900 font-medium text-right">
                  ₹{sale.total.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
