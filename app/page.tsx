"use client"

import { useRouter } from "next/navigation"
import Link from "next/link"
import {
  Package,
  ShoppingCart,
  CalendarClock,
  Bell,
  BarChart3,
  LayoutDashboard,
  Menu,
  X,
  ChevronRight,
  ArrowRight,
  Store,
} from "lucide-react"
import { useState } from "react"

const navLinks = [
  { label: "Home", href: "#" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Contact", href: "#contact" },
]

const features = [
  {
    icon: Package,
    title: "Real-time Stock Tracking",
    description:
      "Monitor your entire inventory in real time with live updates on stock levels across all products and categories.",
  },
  {
    icon: ShoppingCart,
    title: "Fast POS & Billing",
    description:
      "Process sales quickly with an intuitive point-of-sale interface. Generate invoices and receipts instantly.",
  },
  {
    icon: CalendarClock,
    title: "Expiry Date Alerts",
    description:
      "Never sell expired products again. Get automatic alerts for approaching expiry dates and expired items.",
  },
  {
    icon: Bell,
    title: "Low Stock Notifications",
    description:
      "Receive instant notifications when products fall below reorder levels so you never run out of essentials.",
  },
  {
    icon: BarChart3,
    title: "Sales Reports & Analytics",
    description:
      "Gain insights with detailed sales reports, revenue charts, and category-wise performance analytics.",
  },
  {
    icon: LayoutDashboard,
    title: "Easy Product Management",
    description:
      "Add, edit, and organize products with an intuitive dashboard. Manage categories, pricing, and descriptions effortlessly.",
  },
]

export default function HomePage() {
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogin = () => {
    router.push("/dashboard")
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      {/* ── Navbar ── */}
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-zinc-100 bg-white/80 backdrop-blur-lg">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600">
              <Store className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-bold tracking-tight text-zinc-900">
              Stock<span className="text-emerald-600">Wise</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <ul className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.href}
                  className="text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-3 md:flex">
            <button
              onClick={handleLogin}
              className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 shadow-sm"
            >
              Login
            </button>
            <button className="rounded-lg border border-zinc-200 px-5 py-2 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50">
              Get Started
            </button>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex items-center justify-center rounded-lg p-2 text-zinc-600 hover:bg-zinc-100 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="border-t border-zinc-100 bg-white px-4 pb-4 pt-2 md:hidden">
            <ul className="mb-4 space-y-1">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => { handleLogin(); setMobileMenuOpen(false) }}
                className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                Login
              </button>
              <button className="rounded-lg border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50">
                Get Started
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* ── Hero ── */}
      <section className="relative mt-16 flex flex-col items-center justify-center overflow-hidden px-4 py-24 sm:py-32 lg:py-40">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-emerald-50 via-white to-white" />
        <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2">
          <div className="h-[500px] w-[800px] rounded-full bg-emerald-400/10 blur-3xl" />
        </div>

        <div className="relative mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-medium text-emerald-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Trusted by 500+ businesses
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl">
            Smart Inventory Management
            <br />
            <span className="bg-gradient-to-r from-emerald-600 to-emerald-500 bg-clip-text text-transparent">
              for Your Business
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-zinc-500 sm:text-lg">
            Track stock, process sales, and manage expiry dates effortlessly.
            Everything you need to run your inventory in one powerful dashboard.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <button
              onClick={handleLogin}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-200 transition-all hover:bg-emerald-700 hover:shadow-emerald-300"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
            <button className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 px-7 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50">
              Watch Demo
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section id="features" className="border-t border-zinc-100 bg-zinc-50/50 px-4 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
              Features
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Everything you need to stay in control
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-500">
              Powerful tools designed to simplify inventory tracking, sales, and reporting
              so you can focus on growing your business.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <div
                  key={feature.title}
                  className="group rounded-xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md hover:border-emerald-200"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 transition-colors group-hover:bg-emerald-600 group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-zinc-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                    {feature.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ── Pricing ── */}
      <section id="pricing" className="px-4 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-600">
              Pricing
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-base leading-relaxed text-zinc-500">
              Start free and scale as you grow. No hidden fees, no surprises.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 mx-auto max-w-5xl">
            {/* Free */}
            <div className="rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-900">Starter</h3>
              <p className="mt-1 text-sm text-zinc-500">For small businesses just getting started.</p>
              <p className="mt-6">
                <span className="text-4xl font-bold text-zinc-900">$0</span>
                <span className="text-sm text-zinc-500">/mo</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-600">
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Up to 50 products
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Basic inventory tracking
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Email support
                </li>
              </ul>
              <button className="mt-8 w-full rounded-lg border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50">
                Get Started
              </button>
            </div>

            {/* Pro */}
            <div className="relative rounded-xl border-2 border-emerald-500 bg-white p-8 shadow-md">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-emerald-600 px-4 py-1 text-xs font-semibold text-white">
                Most Popular
              </div>
              <h3 className="text-lg font-semibold text-zinc-900">Pro</h3>
              <p className="mt-1 text-sm text-zinc-500">For growing businesses that need more.</p>
              <p className="mt-6">
                <span className="text-4xl font-bold text-zinc-900">$29</span>
                <span className="text-sm text-zinc-500">/mo</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-600">
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Up to 500 products
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Expiry date alerts
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Sales reports & analytics
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Priority support
                </li>
              </ul>
              <button className="mt-8 w-full rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700">
                Get Started
              </button>
            </div>

            {/* Enterprise */}
            <div className="rounded-xl border border-zinc-200 bg-white p-8 shadow-sm">
              <h3 className="text-lg font-semibold text-zinc-900">Enterprise</h3>
              <p className="mt-1 text-sm text-zinc-500">For large teams with advanced needs.</p>
              <p className="mt-6">
                <span className="text-4xl font-bold text-zinc-900">$99</span>
                <span className="text-sm text-zinc-500">/mo</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm text-zinc-600">
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Unlimited products
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Custom integrations
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Dedicated account manager
                </li>
                <li className="flex items-center gap-2">
                  <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  24/7 phone support
                </li>
              </ul>
              <button className="mt-8 w-full rounded-lg border border-zinc-200 px-5 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50">
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer id="contact" className="border-t border-zinc-200 bg-zinc-900 px-4 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600">
                  <Store className="h-4 w-4 text-white" />
                </div>
                <span className="text-base font-bold text-white">
                  Stock<span className="text-emerald-400">Wise</span>
                </span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Smart inventory management for modern businesses. Track, sell, and grow
                with confidence.
              </p>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white">Product</h4>
              <ul className="mt-4 space-y-2">
                {["Features", "Pricing", "Integrations", "Changelog"].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-zinc-400 transition-colors hover:text-white">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white">Company</h4>
              <ul className="mt-4 space-y-2">
                {["About", "Blog", "Careers", "Press"].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-zinc-400 transition-colors hover:text-white">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-white">Contact</h4>
              <ul className="mt-4 space-y-2">
                {["hello@stockwise.com", "+1 (555) 123-4567", "Twitter", "GitHub"].map((item) => (
                  <li key={item}>
                    <span className="text-sm text-zinc-400">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 border-t border-zinc-800 pt-8 text-center">
            <p className="text-xs text-zinc-500">
              &copy; {new Date().getFullYear()} StockWise. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
