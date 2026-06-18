"use client"

import Sidebar from "@/components/dashboard/Sidebar"
import Header from "@/components/dashboard/Header"
import { ProductProvider } from "@/lib/product-context"
import { SalesProvider } from "@/lib/sales-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import MetricCards from "@/components/dashboard/MetricCards"
import RecentSales from "@/components/dashboard/RecentSales"
import LowStockAlerts from "@/components/dashboard/LowStockAlerts"
import RevenueChart from "@/components/dashboard/RevenueChart"

function DashboardContent() {
  const hour = new Date().getHours()
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"

  return (
    <div className="flex h-screen bg-zinc-50">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          <div>
            <h1 className="text-xl font-semibold text-zinc-900">
              {greeting}, Alex 👋
            </h1>
            <p className="text-sm text-zinc-500 mt-0.5">
              Here&apos;s what&apos;s happening with your inventory today.
            </p>
          </div>

          <MetricCards />

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2">
              <RecentSales />
            </div>
            <div>
              <LowStockAlerts />
            </div>
          </div>

          <RevenueChart />
        </main>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <SidebarProvider>
      <ProductProvider>
        <SalesProvider>
          <DashboardContent />
        </SalesProvider>
      </ProductProvider>
    </SidebarProvider>
  )
}
