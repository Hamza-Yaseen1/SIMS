"use client"

import { useState, useMemo, useCallback } from "react"
import Link from "next/link"
import Sidebar from "@/components/dashboard/Sidebar"
import Header from "@/components/dashboard/Header"
import { ToastProvider, useToast } from "@/components/products/Toast"
import { ProductProvider } from "@/lib/product-context"
import { SalesProvider, useSales } from "@/lib/sales-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import { cn } from "@/lib/utils"
import {
  Search,
  Eye,
  Download,
  Calendar,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Receipt,
  FileText,
  List,
} from "lucide-react"

type SortField = "date" | "total"
type SortDir = "asc" | "desc"
type DateFilter = "all" | "today" | "week" | "month" | "custom"

const ITEMS_PER_PAGE = 15

const paymentLabels: Record<string, string> = {
  cash: "Cash",
  card: "Card",
  upi: "UPI / Digital",
  credit: "Credit",
}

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

function getDateRange(filter: DateFilter, customStart?: string, customEnd?: string) {
  const now = new Date()
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())
  const endOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999)

  switch (filter) {
    case "today": {
      return { start: startOfDay(now), end: endOfDay(now) }
    }
    case "week": {
      const day = now.getDay()
      const monday = new Date(now)
      monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
      return { start: startOfDay(monday), end: endOfDay(now) }
    }
    case "month": {
      const first = new Date(now.getFullYear(), now.getMonth(), 1)
      return { start: startOfDay(first), end: endOfDay(now) }
    }
    case "custom": {
      return {
        start: customStart ? new Date(customStart) : startOfDay(now),
        end: customEnd ? new Date(customEnd + "T23:59:59") : endOfDay(now),
      }
    }
    default:
      return null
  }
}

function SalesHistoryContent() {
  const { sales } = useSales()
  const { showToast } = useToast()

  const [search, setSearch] = useState("")
  const [dateFilter, setDateFilter] = useState<DateFilter>("all")
  const [customStart, setCustomStart] = useState("")
  const [customEnd, setCustomEnd] = useState("")
  const [sortField, setSortField] = useState<SortField>("date")
  const [sortDir, setSortDir] = useState<SortDir>("desc")
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    let result = [...sales]

    const q = search.trim().toLowerCase()
    if (q) {
      result = result.filter((s) => {
        const inv = s.invoiceNumber.toLowerCase()
        const name = s.customerName.toLowerCase()
        return inv.includes(q) || name.includes(q)
      })
    }

    const range = getDateRange(dateFilter, customStart, customEnd)
    if (range) {
      result = result.filter((s) => {
        const d = new Date(s.date)
        return d >= range.start && d <= range.end
      })
    }

    result.sort((a, b) => {
      if (sortField === "date") {
        const cmp = new Date(a.date).getTime() - new Date(b.date).getTime()
        return sortDir === "asc" ? cmp : -cmp
      }
      const cmp = a.total - b.total
      return sortDir === "asc" ? cmp : -cmp
    })

    return result
  }, [sales, search, dateFilter, customStart, customEnd, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE))
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const handleSort = useCallback((field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir(field === "date" ? "desc" : "asc")
    }
    setPage(1)
  }, [sortField])

  const SortIcon = useCallback(
    ({ field }: { field: SortField }) => {
      if (sortField !== field) return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-300" />
      return sortDir === "asc"
        ? <ArrowUp className="h-3.5 w-3.5 text-emerald-600" />
        : <ArrowDown className="h-3.5 w-3.5 text-emerald-600" />
    },
    [sortField, sortDir]
  )

  const exportCSV = useCallback(() => {
    if (filtered.length === 0) {
      showToast("No data to export", "error")
      return
    }

    const headers = ["Invoice #", "Date", "Customer", "Items", "Total (₹)", "Payment Method"]
    const rows = filtered.map((s) => [
      s.invoiceNumber,
      formatDate(s.date),
      s.customerName,
      s.items.reduce((sum, i) => sum + i.quantity, 0).toString(),
      s.total.toString(),
      paymentLabels[s.paymentMethod] || s.paymentMethod,
    ])

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n")

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `sales-history-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    showToast("CSV exported successfully", "success")
  }, [filtered, showToast])

  const resetCustom = useCallback(() => {
    setCustomStart("")
    setCustomEnd("")
    setDateFilter("all")
  }, [])

  return (
    <div className="flex h-screen bg-zinc-50">
      <Sidebar forceActive="/sales" />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="space-y-6">
            {/* Title */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-zinc-900">Sales History</h1>
                <p className="text-sm text-zinc-500 mt-0.5">
                  View all previous sales records.
                </p>
              </div>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 flex-wrap items-start sm:items-center justify-between">
              <div className="flex flex-1 gap-3 w-full sm:max-w-lg">
                {/* Search */}
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                    placeholder="Search by invoice or customer..."
                    className="w-full pl-9 pr-4 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Date Filter */}
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                  <select
                    value={dateFilter}
                    onChange={(e) => { setDateFilter(e.target.value as DateFilter); setPage(1) }}
                    className="pl-9 pr-8 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors appearance-none cursor-pointer"
                  >
                    <option value="all">All Dates</option>
                    <option value="today">Today</option>
                    <option value="week">This Week</option>
                    <option value="month">This Month</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                {/* Export CSV */}
                <button
                  onClick={exportCSV}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors shadow-sm whitespace-nowrap"
                >
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">Export CSV</span>
                </button>
              </div>
            </div>

            {/* Custom Date Range */}
            {dateFilter === "custom" && (
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3 p-3 bg-zinc-50 rounded-lg border border-zinc-200">
                <div className="w-full sm:w-auto">
                  <label className="block text-xs font-medium text-zinc-500 mb-1">From</label>
                  <input
                    type="date"
                    value={customStart}
                    onChange={(e) => { setCustomStart(e.target.value); setPage(1) }}
                    className="w-full sm:w-auto px-3 py-1.5 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
                  />
                </div>
                <div className="w-full sm:w-auto">
                  <label className="block text-xs font-medium text-zinc-500 mb-1">To</label>
                  <input
                    type="date"
                    value={customEnd}
                    onChange={(e) => { setCustomEnd(e.target.value); setPage(1) }}
                    className="w-full sm:w-auto px-3 py-1.5 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
                  />
                </div>
                <button
                  onClick={resetCustom}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors shrink-0"
                >
                  Reset
                </button>
              </div>
            )}

            {/* Table */}
            <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
              {filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-50 mb-4">
                    <Receipt className="h-8 w-8 text-zinc-300" />
                  </div>
                  <p className="text-base font-medium text-zinc-900">
                    {sales.length === 0 ? "No sales records yet" : "No matching sales"}
                  </p>
                  <p className="text-sm text-zinc-500 mt-1 mb-4 text-center max-w-xs">
                    {sales.length === 0
                      ? "Complete a sale from the POS to see it here."
                      : "Try adjusting your search or filters."}
                  </p>
                  {sales.length === 0 && (
                    <Link
                      href="/sales"
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                      <List className="h-4 w-4" />
                      Go to Sales
                    </Link>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-zinc-100 bg-zinc-50/50">
                        <th className="text-left px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider">
                          Invoice #
                        </th>
                        <th
                          className="text-left px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider cursor-pointer select-none hover:text-zinc-700 transition-colors"
                          onClick={() => handleSort("date")}
                        >
                          <div className="flex items-center gap-1.5">
                            Date & Time <SortIcon field="date" />
                          </div>
                        </th>
                        <th className="text-left px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider hidden sm:table-cell">
                          Customer
                        </th>
                        <th className="text-center px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider hidden md:table-cell">
                          Items
                        </th>
                        <th
                          className="text-right px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider cursor-pointer select-none hover:text-zinc-700 transition-colors"
                          onClick={() => handleSort("total")}
                        >
                          <div className="flex items-center justify-end gap-1.5">
                            Total <SortIcon field="total" />
                          </div>
                        </th>
                        <th className="text-left px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider hidden lg:table-cell">
                          Payment
                        </th>
                        <th className="text-right px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginated.map((sale, i) => (
                        <tr
                          key={sale.id}
                          className={cn(
                            "border-b border-zinc-50 last:border-0 hover:bg-zinc-50/50 transition-colors",
                            i % 2 === 0 ? "bg-white" : "bg-zinc-50/30"
                          )}
                        >
                          <td className="px-5 py-4">
                            <span className="font-mono text-sm font-medium text-emerald-600">
                              {sale.invoiceNumber}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-zinc-700 whitespace-nowrap">
                            {formatDate(sale.date)}
                          </td>
                          <td className="px-5 py-4 text-zinc-900 hidden sm:table-cell">
                            {sale.customerName}
                          </td>
                          <td className="px-5 py-4 text-center text-zinc-700 tabular-nums hidden md:table-cell">
                            {sale.items.reduce((sum, i) => sum + i.quantity, 0)}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <span className="font-semibold text-zinc-900 tabular-nums">
                              ₹{sale.total.toLocaleString()}
                            </span>
                          </td>
                          <td className="px-5 py-4 hidden lg:table-cell">
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-700">
                              {paymentLabels[sale.paymentMethod] || sale.paymentMethod}
                            </span>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <Link
                              href={`/invoice/${sale.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Pagination */}
              {filtered.length > ITEMS_PER_PAGE && (
                <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100">
                  <p className="text-xs text-zinc-500 hidden sm:block">
                    Showing {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, filtered.length)} of{" "}
                    {filtered.length} entries
                  </p>
                  <p className="text-xs text-zinc-500 sm:hidden">
                    {page}/{totalPages}
                  </p>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      className="px-3 py-1.5 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Prev
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1)
                      .filter((p) => {
                        if (totalPages <= 5) return true
                        return p === 1 || p === totalPages || Math.abs(p - page) <= 1
                      })
                      .map((p, idx, arr) => (
                        <span key={p} className="contents">
                          {idx > 0 && arr[idx - 1] !== p - 1 && (
                            <span className="px-1 text-xs text-zinc-400 hidden sm:inline">...</span>
                          )}
                          <button
                            onClick={() => setPage(p)}
                            className={cn(
                              "px-3 py-1.5 text-xs font-medium rounded-md transition-colors hidden sm:inline-block",
                              p === page
                                ? "bg-emerald-600 text-white"
                                : "text-zinc-600 bg-white border border-zinc-200 hover:bg-zinc-50"
                            )}
                          >
                            {p}
                          </button>
                        </span>
                      ))}
                    <button
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      className="px-3 py-1.5 text-xs font-medium text-zinc-600 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function SalesHistoryPage() {
  return (
    <SidebarProvider>
      <ToastProvider>
        <ProductProvider>
          <SalesProvider>
            <SalesHistoryContent />
          </SalesProvider>
        </ProductProvider>
      </ToastProvider>
    </SidebarProvider>
  )
}
