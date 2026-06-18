"use client"

import { useState, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Sidebar from "@/components/dashboard/Sidebar"
import Header from "@/components/dashboard/Header"
import { ToastProvider, useToast } from "@/components/products/Toast"
import { ProductProvider, useProducts } from "@/lib/product-context"
import { CartProvider, useCart } from "@/lib/cart-context"
import { SalesProvider, useSales, getNextSaleId } from "@/lib/sales-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import { cn } from "@/lib/utils"
import {
  ArrowLeft,
  Receipt,
  ShoppingCart,
  CreditCard,
  User,
  FileText,
  Check,
  Loader2,
  AlertCircle,
  Landmark,
  Smartphone,
  Wallet,
} from "lucide-react"

const paymentMethods = [
  { value: "cash", label: "Cash", icon: Wallet },
  { value: "card", label: "Card", icon: CreditCard },
  { value: "upi", label: "UPI / Digital", icon: Smartphone },
  { value: "credit", label: "Credit", icon: Landmark },
]

const currencySymbol = "₹"

function CheckoutContent() {
  const router = useRouter()
  const { cart, cartTotal, cartCount, clearCart, getProductStock } = useCart()
  const { updateProduct } = useProducts()
  const { addSale } = useSales()
  const { showToast } = useToast()

  const [customerName, setCustomerName] = useState("Walk-in Customer")
  const [paymentMethod, setPaymentMethod] = useState("cash")
  const [notes, setNotes] = useState("")
  const [confirming, setConfirming] = useState(false)

  const saleDate = useMemo(() => {
    const now = new Date()
    return now.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }) + " at " + now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }, [])

  const stockIssues = useMemo(() => {
    const issues: { name: string; available: number; requested: number }[] = []
    cart.forEach((item) => {
      const stock = getProductStock(item.productId)
      if (item.quantity > stock) {
        issues.push({ name: item.name, available: stock, requested: item.quantity })
      }
    })
    return issues
  }, [cart, getProductStock])

  const handleConfirm = useCallback(async () => {
    if (cart.length === 0) return

    if (stockIssues.length > 0) {
      showToast("Some products have insufficient stock", "error")
      return
    }

    setConfirming(true)

    // Minimum delay for UX so the spinner is visible
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const { id: saleId, invoiceNumber } = getNextSaleId()
    const date = new Date().toISOString()

    // Reduce stock for each item
    cart.forEach((item) => {
      const stock = getProductStock(item.productId)
      updateProduct(item.productId, { stock: Math.max(0, stock - item.quantity) })
    })

    // Save sale to context and localStorage
    addSale({
      id: saleId,
      invoiceNumber,
      date,
      customerName,
      paymentMethod,
      items: cart.map((i) => ({
        id: i.productId,
        name: i.name,
        quantity: i.quantity,
        salePrice: i.salePrice,
      })),
      total: cartTotal,
      notes: notes || undefined,
    })

    showToast(
      `Sale completed successfully! ${cartCount} item${cartCount > 1 ? "s" : ""} sold for ${currencySymbol}${cartTotal.toLocaleString()}`,
      "success"
    )

    // Navigate first, then clear cart after a tick to prevent empty-cart flash
    router.push(`/invoice/${saleId}`)
    setTimeout(() => clearCart(), 100)
  }, [cart, stockIssues, cartTotal, cartCount, customerName, paymentMethod, notes, getProductStock, updateProduct, addSale, clearCart, showToast, router])

  const handleCancel = useCallback(() => {
    router.push("/sales")
  }, [router])

  if (cart.length === 0 && !confirming) {
    return (
      <div className="flex h-screen bg-zinc-50">
        <Sidebar forceActive="/sales" />
        <div className="flex flex-1 flex-col min-w-0">
          <Header />
          <main className="flex-1 flex items-center justify-center p-4">
            <div className="text-center max-w-sm">
              <div className="flex justify-center mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100">
                  <ShoppingCart className="h-8 w-8 text-zinc-300" />
                </div>
              </div>
              <h2 className="text-lg font-semibold text-zinc-900 mb-1">Cart is empty</h2>
              <p className="text-sm text-zinc-500 mb-6">
                Add products to the cart from the Sales page before proceeding to checkout.
              </p>
              <Link
                href="/sales"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Go to Sales
              </Link>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-zinc-50">
      <Sidebar forceActive="/sales" />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Link
                  href="/sales"
                  className="flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Sale
                </Link>
              </div>
              <span className="text-xs text-zinc-400 bg-zinc-100 px-2 py-1 rounded-full">
                {saleDate}
              </span>
            </div>

            <div>
              <h1 className="text-xl font-semibold text-zinc-900">Checkout</h1>
              <p className="text-sm text-zinc-500 mt-0.5">
                Review the bill and confirm the sale.
              </p>
            </div>

            {stockIssues.length > 0 && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-800">Insufficient stock detected</p>
                  <ul className="mt-1 text-xs text-red-700 list-disc list-inside space-y-0.5">
                    {stockIssues.map((issue, i) => (
                      <li key={i}>
                        {issue.name}: requested {issue.requested}, only {issue.available} available
                      </li>
                    ))}
                  </ul>
                  <p className="mt-1 text-xs text-red-600">
                    Please go back to Sales and adjust quantities.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              {/* ─── Left: Bill Summary ─── */}
              <div className="lg:col-span-3">
                <div className="rounded-xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-zinc-100 flex items-center gap-2">
                    <Receipt className="h-5 w-5 text-zinc-500" />
                    <h2 className="text-sm font-semibold text-zinc-900">Bill Summary</h2>
                    <span className="flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium ml-auto">
                      {cartCount} item{cartCount > 1 ? "s" : ""}
                    </span>
                  </div>

                  <div className="p-6">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-xs text-zinc-400 uppercase tracking-wider pb-2 border-b border-zinc-100">
                        <span className="flex-1">Item</span>
                        <span className="w-16 text-center">Qty</span>
                        <span className="w-24 text-right">Amount</span>
                      </div>
                      {cart.map((item) => (
                        <div
                          key={item.productId}
                          className="flex items-center justify-between py-2 border-b border-dashed border-zinc-100 last:border-0"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-zinc-900 truncate">
                              {item.name}
                            </p>
                          </div>
                          <div className="w-16 text-center">
                            <span className="text-sm text-zinc-600 tabular-nums">
                              ×{item.quantity}
                            </span>
                          </div>
                          <div className="w-24 text-right">
                            <span className="text-sm font-semibold text-zinc-900 tabular-nums">
                              {currencySymbol}{(item.salePrice * item.quantity).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 pt-4 border-t-2 border-zinc-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-zinc-500">Subtotal ({cartCount} items)</span>
                        <span className="text-sm font-medium text-zinc-900 tabular-nums">
                          {currencySymbol}{cartTotal.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-zinc-100">
                        <span className="text-base font-bold text-zinc-900">Grand Total</span>
                        <span className="text-2xl font-bold text-emerald-600 tabular-nums">
                          {currencySymbol}{cartTotal.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* ─── Right: Checkout Form ─── */}
              <div className="lg:col-span-2">
                <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
                  <div className="px-6 py-4 border-b border-zinc-100 flex items-center gap-2">
                    <FileText className="h-5 w-5 text-zinc-500" />
                    <h2 className="text-sm font-semibold text-zinc-900">Sale Details</h2>
                  </div>

                  <div className="p-6 space-y-5">
                    <div>
                      <label htmlFor="customerName" className="block text-sm font-medium text-zinc-700 mb-1.5">
                        <User className="h-3.5 w-3.5 inline mr-1.5 -mt-0.5" />
                        Customer Name <span className="text-zinc-400 font-normal">(optional)</span>
                      </label>
                      <input
                        id="customerName"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value || "Walk-in Customer")}
                        onFocus={(e) => {
                          if (e.target.value === "Walk-in Customer") {
                            e.target.select()
                          }
                        }}
                        placeholder="Walk-in Customer"
                        className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 mb-2">
                        <CreditCard className="h-3.5 w-3.5 inline mr-1.5 -mt-0.5" />
                        Payment Method <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {paymentMethods.map((method) => {
                          const Icon = method.icon
                          const isSelected = paymentMethod === method.value
                          return (
                            <button
                              key={method.value}
                              type="button"
                              onClick={() => setPaymentMethod(method.value)}
                              className={cn(
                                "flex items-center gap-2 px-3 py-3 text-sm font-medium rounded-lg border transition-colors",
                                isSelected
                                  ? "border-emerald-400 bg-emerald-50 text-emerald-700 ring-1 ring-emerald-400"
                                  : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                              )}
                            >
                              <Icon className={cn("h-4 w-4", isSelected ? "text-emerald-600" : "text-zinc-400")} />
                              <span>{method.label}</span>
                              {isSelected && (
                                <Check className="h-3.5 w-3.5 ml-auto text-emerald-600" />
                              )}
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="notes" className="block text-sm font-medium text-zinc-700 mb-1.5">
                        Notes <span className="text-zinc-400 font-normal">(optional)</span>
                      </label>
                      <textarea
                        id="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={3}
                        placeholder="Any remarks about the sale..."
                        className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors resize-none"
                      />
                    </div>

                    <div className="pt-2 space-y-3">
                      <button
                        onClick={handleConfirm}
                        disabled={confirming || stockIssues.length > 0}
                        className="w-full flex items-center justify-center gap-2 py-3.5 text-sm font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
                      >
                        {confirming ? (
                          <>
                            <Loader2 className="h-5 w-5 animate-spin" />
                            Processing Sale...
                          </>
                        ) : (
                          <>
                            <Check className="h-5 w-5" />
                            Confirm Sale — {currencySymbol}{cartTotal.toLocaleString()}
                          </>
                        )}
                      </button>
                      <button
                        onClick={handleCancel}
                        disabled={confirming}
                        className="w-full flex items-center justify-center gap-2 py-3 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <SidebarProvider>
      <ToastProvider>
        <ProductProvider>
          <SalesProvider>
            <CartProvider>
              <CheckoutContent />
            </CartProvider>
          </SalesProvider>
        </ProductProvider>
      </ToastProvider>
    </SidebarProvider>
  )
}
