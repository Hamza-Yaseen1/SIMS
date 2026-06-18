"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { useSidebar } from "@/lib/sidebar-context"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  CalendarX,
  Menu,
  X,
} from "lucide-react"
import { useState } from "react"

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Products", href: "/products", icon: Package },
  { label: "Expiring", href: "/expiring-products", icon: CalendarX },
  { label: "Sales", href: "/sales", icon: ShoppingCart },
  { label: "Reports", href: "#", icon: BarChart3 },
  { label: "Settings", href: "#", icon: Settings },
]

interface SidebarProps {
  forceActive?: string
}

export default function Sidebar({ forceActive }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const { mobileOpen, setMobileOpen } = useSidebar()
  const pathname = usePathname()

  return (
    <>
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-3 left-3 z-50 flex md:hidden items-center justify-center h-10 w-10 rounded-lg bg-white border border-zinc-200 shadow-sm text-zinc-600 hover:bg-zinc-50 transition-colors"
        aria-label="Open sidebar menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={cn(
          "flex flex-col border-r border-zinc-200 bg-white transition-all duration-300",
          "fixed inset-y-0 left-0 z-50 md:relative md:z-auto",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
          collapsed ? "w-16 md:w-16" : "w-60"
        )}
      >
        <div className={cn("flex items-center gap-3 px-4 h-16 border-b border-zinc-100 shrink-0", collapsed && "justify-center px-2")}>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 shrink-0">
            <Package className="h-5 w-5 text-white" />
          </div>
          <span className="font-semibold text-zinc-900 text-sm tracking-tight whitespace-nowrap flex-1">
            Inventory
          </span>
          <button
            onClick={() => setMobileOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors -mr-1"
            aria-label="Close sidebar menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = forceActive
              ? item.href === forceActive
              : pathname === item.href || (item.href !== "#" && pathname.startsWith(item.href))
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900",
                  collapsed && "justify-center px-2"
                )}
              >
              <item.icon className="h-5 w-5 shrink-0" />
              <span className={cn(collapsed && "hidden md:inline")}>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center h-12 border-t border-zinc-100 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50 transition-colors shrink-0"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </aside>
    </>
  )
}
