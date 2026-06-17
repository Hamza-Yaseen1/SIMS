"use client"

import { useMemo } from "react"
import Link from "next/link"
import { useProducts } from "@/lib/product-context"
import { useSales } from "@/lib/sales-context"
import { cn } from "@/lib/utils"
import {
  Package,
  Warehouse,
  AlertTriangle,
  TrendingUp,
  DollarSign,
} from "lucide-react"

function isToday(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  return (
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate()
  )
}

function isThisMonth(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
}

function isLastMonth(iso: string) {
  const d = new Date(iso)
  const now = new Date()
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  return d.getFullYear() === lastMonth.getFullYear() && d.getMonth() === lastMonth.getMonth()
}

export default function MetricCards() {
  const { products } = useProducts()
  const { sales } = useSales()

  const totalProducts = products.length
  const totalStockQuantity = useMemo(
    () => products.reduce((sum, p) => sum + p.stock, 0),
    [products]
  )
  const lowStockCount = useMemo(
    () => products.filter((p) => p.stock <= 10).length,
    [products]
  )

  const todaySales = useMemo(() => {
    const todays = sales.filter((s) => isToday(s.date))
    const amount = todays.reduce((sum, s) => sum + s.total, 0)
    const items = todays.reduce((sum, s) => sum + s.items.reduce((a, i) => a + i.quantity, 0), 0)
    return { amount, items }
  }, [sales])

  const monthlyRevenue = useMemo(() => {
    const thisMonthSales = sales.filter((s) => isThisMonth(s.date))
    const lastMonthSales = sales.filter((s) => isLastMonth(s.date))
    const thisMonthTotal = thisMonthSales.reduce((sum, s) => sum + s.total, 0)
    const lastMonthTotal = lastMonthSales.reduce((sum, s) => sum + s.total, 0)

    let trend: { value: string; positive: boolean } | undefined
    if (lastMonthTotal > 0) {
      const pct = ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
      trend = {
        value: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`,
        positive: pct >= 0,
      }
    }

    return { amount: thisMonthTotal, trend }
  }, [sales])

  const currencySymbol = "₹"

  const cards = [
    {
      title: "Total Products",
      value: totalProducts.toLocaleString(),
      icon: Package,
      color: "bg-blue-50 text-blue-600",
      border: "border-blue-200",
    },
    {
      title: "Total Stock Quantity",
      value: totalStockQuantity.toLocaleString(),
      subtitle: "units across all products",
      icon: Warehouse,
      color: "bg-violet-50 text-violet-600",
      border: "border-violet-200",
    },
    {
      title: "Low Stock Products",
      value: lowStockCount,
      subtitle: "items below threshold (≤10)",
      icon: AlertTriangle,
      color: "bg-red-50 text-red-600",
      border: "border-red-200",
      highlight: lowStockCount > 0 ? "text-red-600" : undefined,
      link: lowStockCount > 0 ? { text: "View All", href: "/low-stock" } : undefined,
    },
    {
      title: "Today's Sales",
      value: `${currencySymbol}${todaySales.amount.toLocaleString()}`,
      subtitle: `${todaySales.items} item${todaySales.items !== 1 ? "s" : ""} sold`,
      icon: TrendingUp,
      color: "bg-emerald-50 text-emerald-600",
      border: "border-emerald-200",
    },
    {
      title: "Total Revenue",
      value: `${currencySymbol}${monthlyRevenue.amount.toLocaleString()}`,
      subtitle: "This month",
      icon: DollarSign,
      color: "bg-amber-50 text-amber-600",
      border: "border-amber-200",
      trend: monthlyRevenue.trend,
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className={cn(
            "relative overflow-hidden rounded-xl border bg-white p-5 shadow-sm transition-all hover:shadow-md",
            card.border
          )}
        >
          <div className="flex items-start justify-between">
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
                {card.title}
              </p>
              <p className={cn("text-2xl font-bold text-zinc-900", card.highlight)}>
                {card.value}
              </p>
              {card.subtitle && (
                <p className="text-xs text-zinc-400">{card.subtitle}</p>
              )}
              {card.trend && (
                <div className="flex items-center gap-1 mt-1">
                  <span
                    className={cn(
                      "inline-flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full",
                      card.trend.positive
                        ? "text-emerald-600 bg-emerald-50"
                        : "text-red-600 bg-red-50"
                    )}
                  >
                    <TrendingUp className={cn("h-3 w-3", !card.trend.positive && "rotate-180")} />
                    {card.trend.value}
                  </span>
                  <span className="text-xs text-zinc-400">vs last month</span>
                </div>
              )}
              {card.link && (
                <Link
                  href={card.link.href}
                  className="inline-block mt-1 text-xs font-medium text-red-600 hover:text-red-700 underline underline-offset-2"
                >
                  {card.link.text} →
                </Link>
              )}
            </div>
            <div className={cn("flex h-10 w-10 items-center justify-center rounded-lg", card.color)}>
              <card.icon className="h-5 w-5" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
