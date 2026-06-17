"use client"

import { createContext, useContext, useState, useCallback, type ReactNode } from "react"

export interface SaleItem {
  id: number
  name: string
  quantity: number
  salePrice: number
}

export interface Sale {
  id: string
  invoiceNumber: string
  date: string
  customerName: string
  paymentMethod: string
  items: SaleItem[]
  total: number
  notes?: string
}

interface SalesContextType {
  sales: Sale[]
  addSale: (sale: Sale) => void
  getSaleById: (id: string) => Sale | undefined
}

const SalesContext = createContext<SalesContextType | null>(null)

export function useSales() {
  const ctx = useContext(SalesContext)
  if (!ctx) throw new Error("useSales must be used within SalesProvider")
  return ctx
}

const STORAGE_KEY = "inventory-sales"

function loadFromStorage(): Sale[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: Sale[] = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
  } catch { /* ignore */ }
  return []
}

function saveToStorage(sales: Sale[]) {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sales))
  } catch { /* ignore */ }
}

function padSaleId(num: number) {
  return `SALE-${String(num).padStart(4, "0")}`
}

function toInvId(saleId: string) {
  const num = saleId.replace("SALE-", "")
  return `INV-${num.padStart(6, "0")}`
}

function seedData(): Sale[] {
  return [
    {
      id: "SALE-0001", invoiceNumber: "INV-000001",
      date: new Date(Date.now() - 86400000 * 2).toISOString(),
      customerName: "Ravi Sharma", paymentMethod: "cash",
      items: [
        { id: 1, name: "Panadol", salePrice: 180, quantity: 2 },
        { id: 3, name: "Lip Balm", salePrice: 85, quantity: 1 },
      ],
      total: 445,
    },
    {
      id: "SALE-0002", invoiceNumber: "INV-000002",
      date: new Date(Date.now() - 86400000 * 5).toISOString(),
      customerName: "Priya Patel", paymentMethod: "upi",
      items: [
        { id: 2, name: "Vitamin C 500mg", salePrice: 350, quantity: 3 },
      ],
      total: 1050,
    },
    {
      id: "SALE-0003", invoiceNumber: "INV-000003",
      date: new Date(Date.now() - 86400000).toISOString(),
      customerName: "Amit Singh", paymentMethod: "card",
      items: [
        { id: 5, name: "Moisturizing Cream", salePrice: 220, quantity: 1 },
        { id: 8, name: "Sunscreen SPF 50", salePrice: 280, quantity: 2 },
        { id: 11, name: "Shampoo 500ml", salePrice: 340, quantity: 1 },
      ],
      total: 1120,
    },
    {
      id: "SALE-0004", invoiceNumber: "INV-000004",
      date: new Date(Date.now() - 86400000 * 3).toISOString(),
      customerName: "Sneha Gupta", paymentMethod: "cash",
      items: [
        { id: 7, name: "Protein Powder", salePrice: 1200, quantity: 1 },
      ],
      total: 1200,
    },
    {
      id: "SALE-0005", invoiceNumber: "INV-000005",
      date: new Date(Date.now() - 86400000 * 7).toISOString(),
      customerName: "Vikram Joshi", paymentMethod: "credit",
      items: [
        { id: 4, name: "Omega-3 Fish Oil", salePrice: 450, quantity: 2 },
        { id: 6, name: "Ibuprofen 400mg", salePrice: 95, quantity: 5 },
        { id: 10, name: "Multivitamin Tablets", salePrice: 520, quantity: 1 },
      ],
      total: 1515,
    },
    {
      id: "SALE-0006", invoiceNumber: "INV-000006",
      date: new Date(Date.now() - 86400000 * 10).toISOString(),
      customerName: "Ananya Reddy", paymentMethod: "upi",
      items: [
        { id: 9, name: "Cough Syrup", salePrice: 130, quantity: 3 },
        { id: 13, name: "Collagen Powder", salePrice: 890, quantity: 1 },
      ],
      total: 1280,
    },
    {
      id: "SALE-0007", invoiceNumber: "INV-000007",
      date: new Date(Date.now() - 86400000 * 14).toISOString(),
      customerName: "Arjun Nair", paymentMethod: "cash",
      items: [
        { id: 12, name: "Antiseptic Cream", salePrice: 110, quantity: 10 },
        { id: 15, name: "Allergy Relief", salePrice: 160, quantity: 3 },
      ],
      total: 1580,
    },
    {
      id: "SALE-0008", invoiceNumber: "INV-000008",
      date: new Date(Date.now() - 86400000 * 30).toISOString(),
      customerName: "Walk-in Customer", paymentMethod: "card",
      items: [
        { id: 14, name: "Face Wash", salePrice: 195, quantity: 2 },
        { id: 17, name: "Hand Cream", salePrice: 150, quantity: 4 },
        { id: 19, name: "Pain Relief Spray", salePrice: 200, quantity: 1 },
      ],
      total: 1190,
    },
  ]
}

const store: { sales: Sale[]; nextNum: number } = (() => {
  const stored = loadFromStorage()
  if (stored.length > 0) {
    const maxNum = stored.reduce((max, s) => {
      const n = parseInt(s.id.replace("SALE-", ""), 10)
      return isNaN(n) ? max : Math.max(max, n)
    }, 0)
    return { sales: stored, nextNum: maxNum + 1 }
  }
  const seeds = seedData()
  saveToStorage(seeds)
  return { sales: seeds, nextNum: 9 }
})()

export function SalesProvider({ children }: { children: ReactNode }) {
  const [sales, setSales] = useState<Sale[]>(store.sales)

  const addSale = useCallback((sale: Sale) => {
    setSales((prev) => {
      const next = [...prev, sale]
      store.sales = next
      saveToStorage(next)
      return next
    })
  }, [])

  const getSaleById = useCallback(
    (id: string) => sales.find((s) => s.id === id),
    [sales]
  )

  return (
    <SalesContext.Provider value={{ sales, addSale, getSaleById }}>
      {children}
    </SalesContext.Provider>
  )
}

export function getNextSaleId() {
  const num = store.nextNum++
  const id = padSaleId(num)
  return { id, invoiceNumber: toInvId(id) }
}
