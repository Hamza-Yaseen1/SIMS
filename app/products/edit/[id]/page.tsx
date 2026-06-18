"use client"

import { useState, useRef, useCallback } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import Sidebar from "@/components/dashboard/Sidebar"
import Header from "@/components/dashboard/Header"
import { ToastProvider, useToast } from "@/components/products/Toast"
import { ProductProvider, useProducts } from "@/lib/product-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import { categories } from "@/lib/mock-data"
import { cn } from "@/lib/utils"
import {
  ArrowLeft,
  Upload,
  Package,
  Loader2,
  Check,
  SearchX,
} from "lucide-react"

const formCategories = categories.filter((c) => c !== "All")

interface FormErrors {
  name?: string
  category?: string
  costPrice?: string
  salePrice?: string
  stock?: string
  expiryDate?: string
}

const EMPTY_FORM = {
  name: "",
  category: "Medicine",
  costPrice: "",
  salePrice: "",
  stock: "",
  description: "",
  manufacturingDate: "",
  expiryDate: "",
}

function EditProductForm() {
  const params = useParams()
  const router = useRouter()
  const { showToast } = useToast()
  const { getProductById, updateProduct } = useProducts()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const productId = Number(params.id)
  const product = getProductById(productId)

  const [form, setForm] = useState(() => {
    if (!product) return { ...EMPTY_FORM }
    return {
      name: product.name,
      category: product.category,
      costPrice: String(product.costPrice),
      salePrice: String(product.salePrice),
      stock: String(product.stock),
      description: product.description || "",
      manufacturingDate: product.manufacturingDate || "",
      expiryDate: product.expiryDate || "",
    }
  })
  const [imagePreview, setImagePreview] = useState<string | null>(product?.image ?? null)
  const [errors, setErrors] = useState<FormErrors>({})
  const [saving, setSaving] = useState(false)

  const updateField = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const validate = (): boolean => {
    const newErrors: FormErrors = {}
    if (!form.name.trim()) newErrors.name = "Product name is required"
    if (!form.costPrice || Number(form.costPrice) < 0) newErrors.costPrice = "Must be 0 or more"
    if (!form.salePrice || Number(form.salePrice) <= 0) newErrors.salePrice = "Sale price must be greater than 0"
    if (form.salePrice && form.costPrice && Number(form.salePrice) < Number(form.costPrice)) {
      newErrors.salePrice = "Sale price should be higher than purchase price"
    }
    if (!form.stock || Number(form.stock) < 0) newErrors.stock = "Stock must be 0 or more"
    if (!form.expiryDate) newErrors.expiryDate = "Expiry date is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleImageChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !file.type.startsWith("image/")) return
    const reader = new FileReader()
    reader.onload = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file || !file.type.startsWith("image/")) return
    const reader = new FileReader()
    reader.onload = () => setImagePreview(reader.result as string)
    reader.readAsDataURL(file)
  }, [])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const removeImage = useCallback(() => {
    setImagePreview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return
    setSaving(true)

    await new Promise((resolve) => setTimeout(resolve, 800))

    updateProduct(productId, {
      name: form.name.trim(),
      category: form.category,
      costPrice: Number(form.costPrice),
      salePrice: Number(form.salePrice),
      stock: Number(form.stock),
      image: imagePreview || undefined,
      description: form.description.trim() || undefined,
      manufacturingDate: form.manufacturingDate || undefined,
      expiryDate: form.expiryDate,
    })

    showToast(`"${form.name.trim()}" updated successfully`, "success")
    setSaving(false)
    router.push("/products")
  }

  const hasSalePriceError = errors.salePrice && errors.salePrice.includes("higher")

  if (!product) {
    return (
      <div className="flex h-screen bg-zinc-50">
        <Sidebar />
        <div className="flex flex-1 flex-col min-w-0">
          <Header />
          <main className="flex-1 flex items-center justify-center p-4">
            <div className="text-center max-w-sm">
              <div className="flex justify-center mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-zinc-100">
                  <SearchX className="h-8 w-8 text-zinc-400" />
                </div>
              </div>
              <h2 className="text-lg font-semibold text-zinc-900 mb-1">Product not found</h2>
              <p className="text-sm text-zinc-500 mb-6">
                The product with ID &quot;{params.id}&quot; does not exist or has been removed.
              </p>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Products
              </Link>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-zinc-50">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
              <Link
                href="/products"
                className="flex items-center gap-1.5 text-sm font-medium text-zinc-500 hover:text-zinc-900 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Products
              </Link>
            </div>

            <div>
              <h1 className="text-xl font-semibold text-zinc-900">Edit Product</h1>
              <p className="text-sm text-zinc-500 mt-0.5">
                Update the details for &quot;{product.name}&quot;.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
                <div className="px-6 py-4 border-b border-zinc-100">
                  <h2 className="text-sm font-semibold text-zinc-900">Product Information</h2>
                </div>

                <div className="p-6 space-y-5">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="name"
                      type="text"
                      value={form.name}
                      onChange={(e) => updateField("name", e.target.value)}
                      placeholder="e.g. Paracetamol 500mg"
                      className={cn(
                        "w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-colors",
                        errors.name ? "border-red-300 focus:border-red-400" : "border-zinc-200 focus:border-emerald-400"
                      )}
                    />
                    {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                  </div>

                  <div>
                    <label htmlFor="category" className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      id="category"
                      value={form.category}
                      onChange={(e) => updateField("category", e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors appearance-none cursor-pointer"
                    >
                      {formCategories.map((cat) => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="salePrice" className="block text-sm font-medium text-zinc-700 mb-1.5">
                        Sale Price (₹) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-sm font-medium">₹</span>
                        <input
                          id="salePrice"
                          type="number"
                          value={form.salePrice}
                          onChange={(e) => updateField("salePrice", e.target.value)}
                          placeholder="0"
                          min="0"
                          className={cn(
                            "w-full pl-8 pr-3.5 py-2.5 text-sm border rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-colors",
                            errors.salePrice && !hasSalePriceError ? "border-red-300 focus:border-red-400" : hasSalePriceError ? "border-amber-300 focus:border-amber-400" : "border-zinc-200 focus:border-emerald-400"
                          )}
                        />
                      </div>
                      {errors.salePrice && (
                        <p className={cn("mt-1 text-xs", hasSalePriceError ? "text-amber-500" : "text-red-500")}>
                          {errors.salePrice}
                        </p>
                      )}
                      {!errors.salePrice && form.salePrice && form.costPrice && Number(form.salePrice) >= Number(form.costPrice) && (
                        <p className="mt-1 text-xs text-emerald-600 flex items-center gap-1">
                          <Check className="h-3 w-3" /> Margin: ₹{Number(form.salePrice) - Number(form.costPrice)}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="costPrice" className="block text-sm font-medium text-zinc-700 mb-1.5">
                        Purchase Price (₹) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 text-sm font-medium">₹</span>
                        <input
                          id="costPrice"
                          type="number"
                          value={form.costPrice}
                          onChange={(e) => updateField("costPrice", e.target.value)}
                          placeholder="0"
                          min="0"
                          className={cn(
                            "w-full pl-8 pr-3.5 py-2.5 text-sm border rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-colors",
                            errors.costPrice ? "border-red-300 focus:border-red-400" : "border-zinc-200 focus:border-emerald-400"
                          )}
                        />
                      </div>
                      {errors.costPrice && <p className="mt-1 text-xs text-red-500">{errors.costPrice}</p>}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="stock" className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Stock Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="stock"
                      type="number"
                      value={form.stock}
                      onChange={(e) => updateField("stock", e.target.value)}
                      placeholder="0"
                      min="0"
                      className={cn(
                        "w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-colors",
                        errors.stock ? "border-red-300 focus:border-red-400" : "border-zinc-200 focus:border-emerald-400"
                      )}
                    />
                    {errors.stock && <p className="mt-1 text-xs text-red-500">{errors.stock}</p>}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="manufacturingDate" className="block text-sm font-medium text-zinc-700 mb-1.5">
                        Manufacturing Date <span className="text-zinc-400 font-normal">(optional)</span>
                      </label>
                      <input
                        id="manufacturingDate"
                        type="date"
                        value={form.manufacturingDate}
                        onChange={(e) => updateField("manufacturingDate", e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors"
                      />
                    </div>
                    <div>
                      <label htmlFor="expiryDate" className="block text-sm font-medium text-zinc-700 mb-1.5">
                        Expiry Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="expiryDate"
                        type="date"
                        value={form.expiryDate}
                        onChange={(e) => updateField("expiryDate", e.target.value)}
                        className={cn(
                          "w-full px-3.5 py-2.5 text-sm border rounded-lg bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition-colors",
                          errors.expiryDate ? "border-red-300 focus:border-red-400" : "border-zinc-200 focus:border-emerald-400"
                        )}
                      />
                      {errors.expiryDate && <p className="mt-1 text-xs text-red-500">{errors.expiryDate}</p>}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 mb-1.5">
                      Description <span className="text-zinc-400 font-normal">(optional)</span>
                    </label>
                    <textarea
                      value={form.description}
                      onChange={(e) => updateField("description", e.target.value)}
                      rows={3}
                      placeholder="Brief product description..."
                      className="w-full px-3.5 py-2.5 text-sm border border-zinc-200 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 transition-colors resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white shadow-sm">
                <div className="px-6 py-4 border-b border-zinc-100">
                  <h2 className="text-sm font-semibold text-zinc-900">Product Image</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Update the product image.
                  </p>
                </div>

                <div className="p-6">
                  {imagePreview ? (
                    <div className="relative inline-block">
                      <img
                        src={imagePreview}
                        alt="Product preview"
                        className="h-32 w-32 sm:h-40 sm:w-40 object-cover rounded-lg border border-zinc-200"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white text-xs hover:bg-red-600 transition-colors shadow-sm"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      onDrop={handleDrop}
                      onDragOver={handleDragOver}
                      className="flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed border-zinc-200 rounded-lg bg-zinc-50/50 cursor-pointer hover:border-emerald-300 hover:bg-emerald-50/30 transition-colors"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100">
                        <Upload className="h-5 w-5 text-zinc-400" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium text-zinc-700">
                          Click to upload or drag & drop
                        </p>
                        <p className="text-xs text-zinc-400 mt-0.5">
                          PNG, JPG or WebP (max 5MB)
                        </p>
                      </div>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-end">
                <Link
                  href="/products"
                  className="flex items-center justify-center px-5 py-2.5 text-sm font-medium text-zinc-700 bg-white border border-zinc-200 rounded-lg hover:bg-zinc-50 transition-colors"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Package className="h-4 w-4" />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  )
}

export default function EditProductPage() {
  return (
    <SidebarProvider>
      <ToastProvider>
        <ProductProvider>
          <EditProductForm />
        </ProductProvider>
      </ToastProvider>
    </SidebarProvider>
  )
}
