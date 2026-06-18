"use client"

import { useRef, useState, useCallback, useMemo } from "react"
import { useParams } from "next/navigation"
import Link from "next/link"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"
import Sidebar from "@/components/dashboard/Sidebar"
import Header from "@/components/dashboard/Header"
import { ToastProvider, useToast } from "@/components/products/Toast"
import { ProductProvider } from "@/lib/product-context"
import { SalesProvider, useSales } from "@/lib/sales-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import {
  ArrowLeft,
  Printer,
  Download,
  Loader2,
  SearchX,
  Store,
} from "lucide-react"

function InvoiceContent() {
  const params = useParams()
  const { getSaleById } = useSales()
  const { showToast } = useToast()
  const invoiceRef = useRef<HTMLDivElement>(null)
  const [pdfGenerating, setPdfGenerating] = useState(false)

  const invoice = useMemo(() => {
    const id = params.id as string
    return getSaleById(id) ?? null
  }, [params.id, getSaleById])

  const invoiceNumber = useMemo(() => {
    return invoice?.invoiceNumber ?? ""
  }, [invoice])

  const formattedDate = useMemo(() => {
    if (!invoice) return ""
    const d = new Date(invoice.date)
    return d.toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }) + " at " + d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }, [invoice])

  const handlePrint = useCallback(() => {
    window.print()
  }, [])

  const handleDownloadPDF = useCallback(async () => {
    if (!invoiceRef.current || !invoice) return
    setPdfGenerating(true)
    try {
      const canvas = await html2canvas(invoiceRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      })
      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF("p", "mm", "a4")
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      let heightLeft = pdfHeight
      let position = 0

      pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight)
      heightLeft -= pdf.internal.pageSize.getHeight()

      while (heightLeft > 0) {
        position = heightLeft - pdfHeight
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight)
        heightLeft -= pdf.internal.pageSize.getHeight()
      }

      pdf.save(`invoice-${invoiceNumber.toLowerCase()}.pdf`)
      showToast("PDF downloaded successfully", "success")
    } catch {
      showToast("Failed to generate PDF", "error")
    } finally {
      setPdfGenerating(false)
    }
  }, [invoice, invoiceNumber, showToast])

  if (!invoice) {
    return (
      <div className="flex h-screen bg-zinc-50">
        <Sidebar forceActive="/sales" />
        <div className="flex flex-1 flex-col min-w-0">
          <Header />
          <main className="flex-1 flex items-center justify-center p-4">
            <div className="text-center max-w-sm">
              <div className="flex justify-center mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100">
                  <SearchX className="h-8 w-8 text-zinc-400" />
                </div>
              </div>
              <h2 className="text-lg font-semibold text-zinc-900 mb-1">Invoice not found</h2>
              <p className="text-sm text-zinc-500 mb-6">
                The invoice with ID &quot;{params.id}&quot; does not exist or has been removed.
              </p>
              <Link
                href="/sales"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Sales
              </Link>
            </div>
          </main>
        </div>
      </div>
    )
  }

  const paymentLabels: Record<string, string> = {
    cash: "Cash",
    card: "Card",
    upi: "UPI / Digital",
    credit: "Credit",
  }

  return (
    <div className="flex h-screen bg-zinc-50">
      <Sidebar forceActive="/sales" />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Actions Bar */}
            <div className="flex items-center justify-between">
              <Link
                href="/sales"
                className="flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Sales
              </Link>
              <div className="flex items-center gap-2 no-print">
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors shadow-sm"
                >
                  <Printer className="h-4 w-4" />
                  <span className="hidden sm:inline">Print</span>
                </button>
                <button
                  onClick={handleDownloadPDF}
                  disabled={pdfGenerating}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  {pdfGenerating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Download className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">Download PDF</span>
                </button>
              </div>
            </div>

            {/* Invoice */}
            <div
              ref={invoiceRef}
              className="rounded-xl border border-zinc-200 bg-white shadow-sm overflow-hidden print:shadow-none print:border-0"
            >
              {/* Header */}
              <div className="px-4 sm:px-8 pt-6 sm:pt-8 pb-4 sm:pb-6 border-b border-zinc-100">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-600">
                      <Store className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h1 className="text-xl font-bold text-zinc-900">My Store</h1>
                      <p className="text-xs text-zinc-500">Inventory Management System</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-emerald-600">{invoiceNumber}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">{formattedDate}</p>
                  </div>
                </div>
              </div>

              {/* Customer & Meta */}
              <div className="px-4 sm:px-8 py-4 sm:py-5 border-b border-zinc-100 bg-zinc-50/50">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1">Customer</p>
                    <p className="font-medium text-zinc-900">{invoice.customerName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1">Payment</p>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700">
                      {paymentLabels[invoice.paymentMethod] || invoice.paymentMethod}
                    </span>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-1">Date</p>
                    <p className="text-zinc-900">{formattedDate}</p>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="px-4 sm:px-8 py-4 sm:py-5 overflow-x-auto">
                <table className="w-full text-sm min-w-[300px]">
                  <thead>
                    <tr className="border-b border-zinc-200">
                      <th className="text-left pb-3 font-medium text-zinc-500 text-xs uppercase tracking-wider">
                        Item
                      </th>
                      <th className="text-center pb-3 font-medium text-zinc-500 text-xs uppercase tracking-wider w-16">
                        Qty
                      </th>
                      <th className="text-right pb-3 font-medium text-zinc-500 text-xs uppercase tracking-wider w-20 sm:w-24">
                        Price
                      </th>
                      <th className="text-right pb-3 font-medium text-zinc-500 text-xs uppercase tracking-wider w-24 sm:w-28">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice.items.map((item, i) => (
                      <tr key={`${item.id}-${i}`} className="border-b border-dashed border-zinc-100 last:border-0">
                        <td className="py-3.5">
                          <p className="font-medium text-zinc-900">{item.name}</p>
                        </td>
                        <td className="py-3.5 text-center text-zinc-700 tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="py-3.5 text-right text-zinc-700 tabular-nums">
                          ₹{item.salePrice.toLocaleString()}
                        </td>
                        <td className="py-3.5 text-right font-medium text-zinc-900 tabular-nums">
                          ₹{(item.salePrice * item.quantity).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Summary */}
              <div className="px-4 sm:px-8 py-4 sm:py-5 border-t border-zinc-100 bg-zinc-50/50">
                <div className="sm:ml-auto sm:max-w-xs space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-500">Subtotal</span>
                    <span className="font-medium text-zinc-900 tabular-nums">
                      ₹{invoice.total.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t-2 border-zinc-200">
                    <span className="text-base font-bold text-zinc-900">Grand Total</span>
                    <span className="text-xl font-bold text-emerald-600 tabular-nums">
                      ₹{invoice.total.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-4 sm:px-8 py-4 sm:py-6 border-t border-zinc-100 text-center">
                <p className="text-sm font-medium text-zinc-700">Thank you for your purchase!</p>
                <p className="text-xs text-zinc-400 mt-1">
                  Powered by Inventory Management System
                </p>
                {invoice.notes && (
                  <div className="mt-3 pt-3 border-t border-dashed border-zinc-200">
                    <p className="text-xs font-medium text-zinc-500">Notes:</p>
                    <p className="text-xs text-zinc-600 mt-0.5">{invoice.notes}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function InvoicePage() {
  return (
    <SidebarProvider>
      <ToastProvider>
        <ProductProvider>
          <SalesProvider>
            <InvoiceContent />
          </SalesProvider>
        </ProductProvider>
      </ToastProvider>
    </SidebarProvider>
  )
}
