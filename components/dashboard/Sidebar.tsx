"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  CalendarX,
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
  const pathname = usePathname()

  return (
    <aside
      className={cn(
        "flex flex-col border-r border-zinc-200 bg-white transition-all duration-300",
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div className={cn("flex items-center gap-3 px-4 h-16 border-b border-zinc-100", collapsed && "justify-center px-2")}>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 shrink-0">
          <Package className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <span className="font-semibold text-zinc-900 text-sm tracking-tight whitespace-nowrap">
            Inventory
          </span>
        )}
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1">
        {navItems.map((item) => {
          const isActive = forceActive
            ? item.href === forceActive
            : pathname === item.href || (item.href !== "#" && pathname.startsWith(item.href))
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900",
                collapsed && "justify-center px-2"
              )}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-center h-12 border-t border-zinc-100 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50 transition-colors"
      >
        {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
      </button>
    </aside>
  )
}
