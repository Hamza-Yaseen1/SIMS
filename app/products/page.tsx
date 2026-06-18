"use client"

import { useState, useMemo, useCallback } from "react"
import Sidebar from "@/components/dashboard/Sidebar"
import Header from "@/components/dashboard/Header"
import ProductToolbar from "@/components/products/ProductToolbar"
import ProductTable from "@/components/products/ProductTable"
import ProductModal from "@/components/products/ProductModal"
import DeleteConfirmDialog from "@/components/products/DeleteConfirmDialog"
import { ToastProvider, useToast } from "@/components/products/Toast"
import { ProductProvider, useProducts } from "@/lib/product-context"
import { SidebarProvider } from "@/lib/sidebar-context"
import { categories, type ProductItem } from "@/lib/mock-data"

function ProductsContent() {
  const { products, addProduct, updateProduct, deleteProduct } = useProducts()
  const [search, setSearch] = useState("")
  const [category, setCategory] = useState("All")
  const [modalOpen, setModalOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ProductItem | null>(null)
  const { showToast } = useToast()

  const filtered = useMemo(() => {
    let result = products
    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter((p) => p.name.toLowerCase().includes(q))
    }
    if (category !== "All") {
      result = result.filter((p) => p.category === category)
    }
    return result
  }, [products, search, category])

  const handleAdd = useCallback(() => {
    setEditingProduct(null)
    setModalOpen(true)
  }, [])

  const handleEdit = useCallback((product: ProductItem) => {
    setEditingProduct(product)
    setModalOpen(true)
  }, [])

  const handleDelete = useCallback((product: ProductItem) => {
    setDeleteTarget(product)
  }, [])

  const handleSave = useCallback((data: Omit<ProductItem, "id"> & { id?: number }) => {
    if (data.id) {
      updateProduct(data.id, data)
      showToast(`"${data.name}" updated successfully`, "success")
    } else {
      const { id: _, ...rest } = data
      addProduct(rest)
      showToast(`"${data.name}" added successfully`, "success")
    }
    setModalOpen(false)
    setEditingProduct(null)
  }, [addProduct, updateProduct, showToast])

  const handleDeleteConfirm = useCallback(() => {
    if (!deleteTarget) return
    deleteProduct(deleteTarget.id)
    showToast(`"${deleteTarget.name}" deleted`, "error")
    setDeleteTarget(null)
  }, [deleteTarget, deleteProduct, showToast])

  return (
    <div className="flex h-screen bg-zinc-50">
      <Sidebar />
      <div className="flex flex-1 flex-col min-w-0">
        <Header />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-6">
          <div>
            <h1 className="text-xl font-semibold text-zinc-900">Products</h1>
            <p className="text-sm text-zinc-500 mt-0.5">Manage your inventory</p>
          </div>

          <ProductToolbar
            search={search}
            onSearchChange={setSearch}
            category={category}
            onCategoryChange={setCategory}
            onAdd={handleAdd}
          />

          <ProductTable
            products={filtered}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        </main>
      </div>

      <ProductModal
        open={modalOpen}
        onClose={() => { setModalOpen(false); setEditingProduct(null) }}
        onSave={handleSave}
        product={editingProduct}
      />

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        productName={deleteTarget?.name ?? ""}
      />
    </div>
  )
}

export default function ProductsPage() {
  return (
    <SidebarProvider>
      <ToastProvider>
        <ProductProvider>
          <ProductsContent />
        </ProductProvider>
      </ToastProvider>
    </SidebarProvider>
  )
}
