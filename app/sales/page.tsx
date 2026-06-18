"use client"

import { useState, useMemo, useCallback } from "react"
import Link from "next/link"
import Sidebar from "@/components/dashboard/Sidebar"
import Header from "@/components/dashboard/Header"
import { ToastProvider, useToast } from "@/components/products/Toast"
import { ProductProvider, useProducts } from "@/lib/product-context"
import { CartProvider, useCart } from "@/lib/cart-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import { cn } from "@/lib/utils"
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Receipt,
  Package,
  X,
  ArrowRight,
} from "lucide-react"

function PosContent() {
  const { products } = useProducts()
  const { cart, addToCart, updateQuantity, removeFromCart, clearCart, cartTotal, cartCount, getProductStock } = useCart()
  const { showToast } = useToast()
  const [searchQuery, setSearchQuery] = useState("")

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((p) => {
      if (p.stock <= 0) return false
      if (!q) return true
      return p.name.toLowerCase().includes(q)
    })
  }, [products, searchQuery])

  const handleAddToCart = useCallback(
    (productId: number, name: string, salePrice: number, quantity: number) => {
      const result = addToCart(productId, name, salePrice, quantity)
      if (!result.success) showToast(result.message!, "error")
    },
    [addToCart, showToast]
  )

  const handleUpdateQuantity = useCallback(
    (productId: number, newQty: number) => {
      if (newQty < 1) return
      const result = updateQuantity(productId, newQty)
      if (!result.success) showToast(result.message!, "error")
    },
    [updateQuantity, showToast]
  )

  return (
    <div className="flex h-screen bg-zinc-50">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <div className="flex flex-1 flex-col md:flex-row overflow-hidden">
          {/* ─── Left Side: Product Selection ─── */}
          <div className="flex flex-col flex-1 min-w-0 p-4 md:p-6 lg:p-8 overflow-y-auto">
            <div className="mb-5">
              <div className="flex items-center justify-between mb-1">
                <h1 className="text-xl font-semibold text-zinc-900">Point of Sale</h1>
                <span className="text-xs text-zinc-400 bg-zinc-100 px-2 py-1 rounded-full">
                  {products.filter((p) => p.stock > 0).length} items available
                </span>
              </div>
              <p className="text-sm text-zinc-500">Search and add products to the bill.</p>
            </div>

            <div className="relative mb-5">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products by name..."
                className="w-full pl-11 pr-4 py-3 text-sm border border-zinc-200 rounded-xl bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors shadow-sm"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-400 hover:text-zinc-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100 mb-3">
                  <Package className="h-7 w-7 text-zinc-300" />
                </div>
                <p className="text-sm font-medium text-zinc-900">No products found</p>
                <p className="text-xs text-zinc-500 mt-1">
                  {searchQuery ? "Try a different search term." : "All products are out of stock."}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {filtered.map((product) => {
                  const stock = getProductStock(product.id)
                  const isLowStock = stock < 10
                  return (
                    <ProductCard
                      key={product.id}
                      product={product}
                      stock={stock}
                      isLowStock={isLowStock}
                      onAddToCart={(qty) =>
                        handleAddToCart(product.id, product.name, product.salePrice, qty)
                      }
                    />
                  )
                })}
              </div>
            )}
          </div>

          {/* ─── Right Side: Cart / Bill ─── */}
          <div className="w-full md:w-80 xl:w-96 shrink-0 border-t md:border-t-0 md:border-l border-zinc-200 bg-white flex flex-col max-h-64 md:max-h-none">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-zinc-100">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-zinc-500" />
                <h2 className="text-sm font-semibold text-zinc-900">Current Bill</h2>
                {cartCount > 0 && (
                  <span className="flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium">
                    {cartCount}
                  </span>
                )}
              </div>
              {cart.length > 0 && (
                <button
                  onClick={clearCart}
                  className="flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-zinc-50">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-zinc-50 mb-3">
                    <ShoppingCart className="h-7 w-7 text-zinc-300" />
                  </div>
                  <p className="text-sm font-medium text-zinc-900">Bill is empty</p>
                  <p className="text-xs text-zinc-500 mt-1">
                    Search and add products to start billing.
                  </p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.productId} className="px-4 py-3 hover:bg-zinc-50/50 transition-colors">
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <p className="text-sm font-medium text-zinc-900 leading-tight line-clamp-1">
                        {item.name}
                      </p>
                      <button
                        onClick={() => removeFromCart(item.productId)}
                        className="p-0.5 rounded text-zinc-300 hover:text-red-500 transition-colors shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="flex h-6 w-6 items-center justify-center rounded border border-zinc-200 text-zinc-500 hover:bg-zinc-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium text-zinc-900 tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-zinc-200 text-zinc-500 hover:bg-zinc-50 transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-sm font-semibold text-zinc-900 tabular-nums">
                        ₹{(item.salePrice * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-zinc-100 px-4 py-3 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-zinc-500">Subtotal ({cartCount} items)</span>
                  <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                    ₹{cartTotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                  <span className="text-base font-bold text-zinc-900">Grand Total</span>
                  <span className="text-xl font-bold text-emerald-600 tabular-nums">
                    ₹{cartTotal.toLocaleString()}
                  </span>
                </div>
                <Link
                  href="/checkout"
                  className="w-full flex items-center justify-center gap-2 py-3 text-sm font-semibold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
                >
                  <ArrowRight className="h-5 w-5" />
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Product Card Sub-Component ─── */
function ProductCard({
  product,
  stock,
  isLowStock,
  onAddToCart,
}: {
  product: { id: number; name: string; salePrice: number; image?: string; category: string }
  stock: number
  isLowStock: boolean
  onAddToCart: (qty: number) => void
}) {
  const [qty, setQty] = useState(1)

  const handleAdd = () => {
    onAddToCart(qty)
    setQty(1)
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm hover:shadow-md transition-all">
      <div className="flex items-start gap-3 mb-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 shrink-0">
          <Package className="h-5 w-5" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-zinc-900 truncate">{product.name}</p>
          <p className="text-xs text-zinc-400">{product.category}</p>
        </div>
        <p className="text-base font-bold text-zinc-900 shrink-0">₹{product.salePrice}</p>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
              isLowStock ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"
            )}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", isLowStock ? "bg-amber-500" : "bg-emerald-500")} />
            {stock} in stock
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center border border-zinc-200 rounded-lg overflow-hidden">
            <button
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="flex h-8 w-8 items-center justify-center text-zinc-500 hover:bg-zinc-50 transition-colors"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <input
              type="number"
              value={qty}
              onChange={(e) => setQty(Math.max(1, Math.min(stock, Number(e.target.value) || 1)))}
              className="w-10 h-8 text-center text-sm font-medium text-zinc-900 border-x border-zinc-200 bg-white [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <button
              onClick={() => setQty((q) => Math.min(stock, q + 1))}
              className="flex h-8 w-8 items-center justify-center text-zinc-500 hover:bg-zinc-50 transition-colors"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
          <button
            onClick={handleAdd}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SalesPage() {
  return (
    <SidebarProvider>
      <ToastProvider>
        <ProductProvider>
          <CartProvider>
            <PosContent />
          </CartProvider>
        </ProductProvider>
      </ToastProvider>
    </SidebarProvider>
  )
}
