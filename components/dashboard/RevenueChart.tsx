"use client"

import { useMemo } from "react"
import { useSales } from "@/lib/sales-context"
import { TrendingUp } from "lucide-react"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export default function RevenueChart() {
  const { sales } = useSales()

  const chartData = useMemo(() => {
    const map = new Map<string, number>()
    sales.forEach((s) => {
      const d = new Date(s.date)
      const key = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`
      map.set(key, (map.get(key) ?? 0) + s.total)
    })

    const entries = Array.from(map.entries())
    entries.sort((a, b) => {
      const [aM, aY] = a[0].split(" ")
      const [bM, bY] = b[0].split(" ")
      const ma = MONTHS.indexOf(aM)
      const mb = MONTHS.indexOf(bM)
      return Number(aY) - Number(bY) || ma - mb
    })

    return entries.map(([month, revenue]) => ({ month: month.split(" ")[0], revenue }))
  }, [sales])

  const trend = useMemo(() => {
    if (chartData.length < 2) return null
    const last = chartData[chartData.length - 1].revenue
    const prev = chartData[chartData.length - 2].revenue
    if (prev === 0) return null
    const pct = ((last - prev) / prev) * 100
    return {
      value: `${pct >= 0 ? "+" : ""}${pct.toFixed(1)}%`,
      positive: pct >= 0,
    }
  }, [chartData])

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">Revenue Trend</h3>
          <p className="text-xs text-zinc-500 mt-0.5">Monthly revenue overview</p>
        </div>
        {trend && (
          <div
            className={`flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full ${
              trend.positive
                ? "text-emerald-600 bg-emerald-50"
                : "text-red-600 bg-red-50"
            }`}
          >
            <TrendingUp className={`h-3.5 w-3.5 ${!trend.positive && "rotate-180"}`} />
            {trend.value}
          </div>
        )}
      </div>
      <div className="p-4">
        {chartData.length === 0 ? (
          <div className="flex items-center justify-center h-[220px] text-sm text-zinc-400">
            No sales data yet
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 11, fill: "#a1a1aa" }}
                axisLine={{ stroke: "#e4e4e7" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#a1a1aa" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{
                  background: "#fff",
                  border: "1px solid #e4e4e7",
                  borderRadius: "8px",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                  fontSize: "12px",
                }}
                formatter={(value) => [`₹${Number(value).toLocaleString()}`, "Revenue"]}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#059669"
                strokeWidth={2.5}
                dot={{ fill: "#059669", stroke: "#fff", strokeWidth: 2, r: 4 }}
                activeDot={{ fill: "#059669", stroke: "#fff", strokeWidth: 2, r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  )
}
