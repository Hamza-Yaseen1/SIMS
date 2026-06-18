"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"
import { categories, type ProductItem } from "@/lib/mock-data"

interface ProductModalProps {
  open: boolean
  onClose: () => void
  onSave: (product: Omit<ProductItem, "id"> & { id?: number }) => void
  product?: ProductItem | null
}

const emptyForm = {
  name: "",
  category: "Medicine",
  salePrice: 0,
  costPrice: 0,
  stock: 0,
  description: "",
  manufacturingDate: "",
  expiryDate: "",
}

type FormErrors = Partial<Record<keyof ReturnType<typeof validateForm>, string>>

function validateForm(data: typeof emptyForm & { salePrice: number; costPrice: number; stock: number }) {
  const errors: Record<string, string> = {}
  if (!data.name.trim()) errors.name = "Product name is required"
  if (data.salePrice <= 0) errors.salePrice = "Sale price must be greater than 0"
  if (data.costPrice < 0) errors.costPrice = "Cost price cannot be negative"
  if (data.stock < 0) errors.stock = "Stock cannot be negative"
  if (data.description && data.description.length > 500) errors.description = "Description too long (max 500 chars)"
  if (!data.expiryDate) errors.expiryDate = "Expiry date is required"
  return errors
}

export default function ProductModal({ open, onClose, onSave, product }: ProductModalProps) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState<FormErrors>({})

  const isEditing = !!product

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        category: product.category,
        salePrice: product.salePrice,
        costPrice: product.costPrice,
        stock: product.stock,
        description: product.description || "",
        manufacturingDate: product.manufacturingDate || "",
        expiryDate: product.expiryDate || "",
      })
    } else {
      setForm(emptyForm)
    }
    setErrors({})
  }, [product, open])

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const validationErrors = validateForm(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }
    onSave({
      ...(isEditing ? { id: product!.id } : {}),
      name: form.name.trim(),
      category: form.category,
      salePrice: form.salePrice,
      costPrice: form.costPrice,
      stock: form.stock,
      description: form.description.trim() || undefined,
      manufacturingDate: form.manufacturingDate || undefined,
      expiryDate: form.expiryDate,
    })
  }

  const updateField = (field: string, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-xl shadow-xl border border-zinc-200 w-full max-w-lg max-h-[90vh] overflow-y-auto z-50">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
          <h2 className="text-lg font-semibold text-zinc-900">
            {isEditing ? "Edit Product" : "Add New Product"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Product Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className={cn(
                "w-full px-3 py-2 text-sm border rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-colors",
                errors.name ? "border-red-300 focus:border-red-400" : "border-zinc-200 focus:border-emerald-400"
              )}
              placeholder="Enter product name"
            />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Category</label>
            <select
              value={form.category}
              onChange={(e) => updateField("category", e.target.value)}
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
            >
              {categories.filter((c) => c !== "All").map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Sale Price (₹)</label>
              <input
                type="number"
                value={form.salePrice || ""}
                onChange={(e) => updateField("salePrice", Math.max(0, Number(e.target.value)))}
                className={cn(
                  "w-full px-3 py-2 text-sm border rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-colors",
                  errors.salePrice ? "border-red-300 focus:border-red-400" : "border-zinc-200 focus:border-emerald-400"
                )}
                placeholder="0"
              />
              {errors.salePrice && <p className="mt-1 text-xs text-red-500">{errors.salePrice}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Cost Price (₹)</label>
              <input
                type="number"
                value={form.costPrice || ""}
                onChange={(e) => updateField("costPrice", Math.max(0, Number(e.target.value)))}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
                placeholder="0"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Stock Quantity</label>
            <input
              type="number"
              value={form.stock || ""}
              onChange={(e) => updateField("stock", Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
              placeholder="0"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Manufacturing Date</label>
              <input
                type="date"
                value={form.manufacturingDate}
                onChange={(e) => updateField("manufacturingDate", e.target.value)}
                className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">
                Expiry Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.expiryDate}
                onChange={(e) => updateField("expiryDate", e.target.value)}
                className={cn(
                  "w-full px-3 py-2 text-sm border rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-colors",
                  errors.expiryDate ? "border-red-300 focus:border-red-400" : "border-zinc-200 focus:border-emerald-400"
                )}
              />
              {errors.expiryDate && <p className="mt-1 text-xs text-red-500">{errors.expiryDate}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-zinc-700 mb-1">Description (optional)</label>
            <textarea
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              rows={3}
              className="w-full px-3 py-2 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors resize-none"
              placeholder="Brief product description..."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
            >
              {isEditing ? "Save Changes" : "Add Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
