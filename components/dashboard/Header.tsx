"use client"

import { Bell, Search, ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"

export default function Header() {
  const [showDropdown, setShowDropdown] = useState(false)

  return (
    <header className="flex items-center justify-between h-16 px-4 md:px-6 border-b border-zinc-200 bg-white">
      <div className="flex items-center gap-3 md:gap-4 flex-1 min-w-0 pl-10 md:pl-0">
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            placeholder="Search products, sales..."
            className="w-full pl-9 pr-4 py-2 text-sm border border-zinc-200 rounded-lg bg-zinc-50 text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        <button className="relative p-2 rounded-lg text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white" />
        </button>

        <div className="relative">
          <button
            onClick={() => setShowDropdown(!showDropdown)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-lg hover:bg-zinc-50 transition-colors"
          >
            <div className="h-8 w-8 rounded-full bg-emerald-600 flex items-center justify-center text-white text-sm font-medium shrink-0">
              A
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-zinc-900 leading-tight">Alex Morgan</p>
              <p className="text-xs text-zinc-500 leading-tight">Admin</p>
            </div>
            <ChevronDown className="h-4 w-4 text-zinc-400 hidden sm:block" />
          </button>

          {showDropdown && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowDropdown(false)} />
              <div className="absolute right-0 mt-1 w-48 py-1 bg-white border border-zinc-200 rounded-lg shadow-lg z-20">
                <button className="w-full px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 text-left">Profile</button>
                <button className="w-full px-4 py-2 text-sm text-zinc-700 hover:bg-zinc-50 text-left">Settings</button>
                <hr className="my-1 border-zinc-100" />
                <button className="w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 text-left">Sign out</button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
