"use client"

import { useState, useMemo } from "react"
import { cn } from "@/lib/utils"
import { type ProductItem } from "@/lib/mock-data"
import {
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  Package,
  PackageOpen,
  Calendar,
  AlertTriangle,
} from "lucide-react"

type SortField = "name" | "salePrice" | "stock" | "category"
type SortDir = "asc" | "desc"

const ITEMS_PER_PAGE = 10

interface ProductTableProps {
  products: ProductItem[]
  onEdit: (product: ProductItem) => void
  onDelete: (product: ProductItem) => void
}

export default function ProductTable({ products, onEdit, onDelete }: ProductTableProps) {
  const [sortField, setSortField] = useState<SortField>("name")
  const [sortDir, setSortDir] = useState<SortDir>("asc")
  const [page, setPage] = useState(1)

  const sorted = useMemo(() => {
    const copy = [...products]
    copy.sort((a, b) => {
      const aVal = a[sortField]
      const bVal = b[sortField]
      const cmp = typeof aVal === "string"
        ? (aVal as string).localeCompare(bVal as string)
        : (aVal as number) - (bVal as number)
      return sortDir === "asc" ? cmp : -cmp
    })
    return copy
  }, [products, sortField, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / ITEMS_PER_PAGE))
  const paginated = sorted.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortField(field)
      setSortDir("asc")
    }
    setPage(1)
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="h-3.5 w-3.5 text-zinc-300" />
    return sortDir === "asc"
      ? <ArrowUp className="h-3.5 w-3.5 text-emerald-600" />
      : <ArrowDown className="h-3.5 w-3.5 text-emerald-600" />
  }

  const getStockStyle = (stock: number) => {
    if (stock < 10) return "text-red-600 bg-red-50"
    if (stock <= 20) return "text-amber-600 bg-amber-50"
    return "text-emerald-600 bg-emerald-50"
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "—"
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
  }

  const getExpiryStatus = (expiryDate?: string) => {
    if (!expiryDate) return { text: "—", class: "text-zinc-400", showIcon: false }
    
    const today = new Date()
    const expiry = new Date(expiryDate)
    const daysUntilExpiry = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysUntilExpiry < 0) {
      return { text: "Expired", class: "text-red-600 font-medium", showIcon: true }
    } else if (daysUntilExpiry <= 30) {
      return { text: `${daysUntilExpiry}d left`, class: "text-amber-600 font-medium", showIcon: true }
    } else if (daysUntilExpiry <= 90) {
      return { text: formatDate(expiryDate), class: "text-amber-500", showIcon: false }
    }
    return { text: formatDate(expiryDate), class: "text-emerald-600", showIcon: false }
  }

  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
        <div className="flex flex-col items-center justify-center py-16 px-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-50 mb-4">
            <PackageOpen className="h-8 w-8 text-zinc-300" />
          </div>
          <p className="text-base font-medium text-zinc-900">No products found</p>
          <p className="text-sm text-zinc-500 mt-1 mb-4 text-center max-w-xs">
            Try adjusting your search or filter, or add a new product.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-100 bg-zinc-50/50">
              <th
                className="text-left px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider cursor-pointer select-none hover:text-zinc-700 transition-colors"
                onClick={() => handleSort("name")}
              >
                <div className="flex items-center gap-1.5">
                  Product Name <SortIcon field="name" />
                </div>
              </th>
              <th
                className="text-left px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider cursor-pointer select-none hover:text-zinc-700 transition-colors"
                onClick={() => handleSort("category")}
              >
                <div className="flex items-center gap-1.5">
                  Category <SortIcon field="category" />
                </div>
              </th>
              <th
                className="text-right px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider cursor-pointer select-none hover:text-zinc-700 transition-colors"
                onClick={() => handleSort("salePrice")}
              >
                <div className="flex items-center justify-end gap-1.5">
                  Sale Price <SortIcon field="salePrice" />
                </div>
              </th>
              <th className="text-right px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider hidden lg:table-cell">
                Cost Price
              </th>
              <th
                className="text-right px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider cursor-pointer select-none hover:text-zinc-700 transition-colors"
                onClick={() => handleSort("stock")}
              >
                <div className="flex items-center justify-end gap-1.5">
                  Stock <SortIcon field="stock" />
                </div>
              </th>
              <th className="text-left px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider hidden xl:table-cell">
                Expiry Date
              </th>
              <th className="text-left px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider hidden sm:table-cell">
                Status
              </th>
              <th className="text-right px-5 py-3.5 font-medium text-zinc-500 text-xs uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((product, i) => {
              const stockClass = getStockStyle(product.stock)
              const isLowStock = product.stock < 10
              const expiryStatus = getExpiryStatus(product.expiryDate)
              const prevPageCount = (page - 1) * ITEMS_PER_PAGE
              return (
                <tr
                  key={product.id}
                  className={cn(
                    "border-b border-zinc-50 last:border-0 hover:bg-zinc-50/50 transition-colors",
                    i % 2 === 0 ? "bg-white" : "bg-zinc-50/30"
                  )}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
                        <Package className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-zinc-900">{product.name}</p>
                        {product.description && (
                          <p className="text-xs text-zinc-400 truncate max-w-[160px]">{product.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-700">
                      {product.category}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <p className="text-sm font-semibold text-zinc-900">₹{product.salePrice}</p>
                  </td>
                  <td className="px-5 py-4 text-right hidden lg:table-cell">
                    <p className="text-sm text-zinc-400">₹{product.costPrice}</p>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", stockClass)}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-5 py-4 hidden xl:table-cell">
                    <div className="flex items-center gap-1.5">
                      {expiryStatus.showIcon && <AlertTriangle className="h-3.5 w-3.5" />}
                      <span className={cn("text-xs", expiryStatus.class)}>
                        {expiryStatus.text}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <span className={cn(
                      "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
                      isLowStock
                        ? "bg-red-50 text-red-600"
                        : "bg-emerald-50 text-emerald-600"
                    )}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", isLowStock ? "bg-red-500" : "bg-emerald-500")} />
                      {isLowStock ? "Low Stock" : "In Stock"}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onEdit(product)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDelete(product)}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100">
          <p className="text-xs text-zinc-500 hidden sm:block">
            Showing {(page - 1) * ITEMS_PER_PAGE + 1}–{Math.min(page * ITEMS_PER_PAGE, sorted.length)} of{" "}
            {sorted.length} products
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
  )
}
