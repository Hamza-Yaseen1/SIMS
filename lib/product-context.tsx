"use client"

import { createContext, useContext, useReducer, useCallback, type ReactNode } from "react"
import { initialProducts, type ProductItem } from "@/lib/mock-data"

// ─── Module-level store (survives page navigations in the same session) ───
const store: { products: ProductItem[] } = {
  products: structuredClone(initialProducts),
}

// ─── Actions ───
type Action =
  | { type: "ADD_PRODUCT"; payload: ProductItem }
  | { type: "UPDATE_PRODUCT"; payload: { id: number; data: Partial<ProductItem> } }
  | { type: "DELETE_PRODUCT"; payload: { id: number } }

function reducer(state: ProductItem[], action: Action): ProductItem[] {
  let next: ProductItem[]
  switch (action.type) {
    case "ADD_PRODUCT":
      next = [...state, action.payload]
      break
    case "UPDATE_PRODUCT":
      next = state.map((p) =>
        p.id === action.payload.id ? { ...p, ...action.payload.data } : p
      )
      break
    case "DELETE_PRODUCT":
      next = state.filter((p) => p.id !== action.payload.id)
      break
    default:
      return state
  }
  store.products = next
  return next
}

// ─── Context ───
interface ProductsContextType {
  products: ProductItem[]
  addProduct: (product: Omit<ProductItem, "id">) => ProductItem
  updateProduct: (id: number, data: Partial<ProductItem>) => void
  deleteProduct: (id: number) => void
  reduceStock: (id: number, quantity: number) => void
  restoreStock: (id: number, quantity: number) => void
  getProductById: (id: number) => ProductItem | undefined
  getLowStockProducts: (threshold?: number) => ProductItem[]
}

const ProductsContext = createContext<ProductsContextType | null>(null)

export function useProducts() {
  const ctx = useContext(ProductsContext)
  if (!ctx) throw new Error("useProducts must be used within ProductProvider")
  return ctx
}

export function ProductProvider({ children }: { children: ReactNode }) {
  const [products, dispatch] = useReducer(reducer, store.products)

  const addProduct = useCallback(
    (product: Omit<ProductItem, "id">) => {
      const maxId = products.reduce((max, p) => Math.max(max, p.id), 0)
      const newProduct: ProductItem = { ...product, id: maxId + 1 }
      dispatch({ type: "ADD_PRODUCT", payload: newProduct })
      return newProduct
    },
    [products]
  )

  const updateProduct = useCallback((id: number, data: Partial<ProductItem>) => {
    dispatch({ type: "UPDATE_PRODUCT", payload: { id, data } })
  }, [])

  const deleteProduct = useCallback((id: number) => {
    dispatch({ type: "DELETE_PRODUCT", payload: { id } })
  }, [])

  const reduceStock = useCallback((id: number, quantity: number) => {
    const p = store.products.find((p) => p.id === id)
    if (!p) return
    dispatch({
      type: "UPDATE_PRODUCT",
      payload: { id, data: { stock: Math.max(0, p.stock - quantity) } },
    })
  }, [])

  const restoreStock = useCallback((id: number, quantity: number) => {
    dispatch({
      type: "UPDATE_PRODUCT",
      payload: { id, data: { stock: (store.products.find((p) => p.id === id)?.stock ?? 0) + quantity } },
    })
  }, [])

  const getProductById = useCallback(
    (id: number) => store.products.find((p) => p.id === id),
    []
  )

  const getLowStockProducts = useCallback(
    (threshold = 10) => store.products.filter((p) => p.stock <= threshold),
    []
  )

  return (
    <ProductsContext.Provider
      value={{
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        reduceStock,
        restoreStock,
        getProductById,
        getLowStockProducts,
      }}
    >
      {children}
    </ProductsContext.Provider>
  )
}
