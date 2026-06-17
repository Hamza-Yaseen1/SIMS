"use client"

import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react"
import { useProducts } from "@/lib/product-context"

export interface CartItem {
  productId: number
  name: string
  salePrice: number
  quantity: number
}

interface CartContextType {
  cart: CartItem[]
  addToCart: (productId: number, name: string, salePrice: number, quantity: number) => { success: boolean; message?: string }
  updateQuantity: (productId: number, newQty: number) => { success: boolean; message?: string }
  removeFromCart: (productId: number) => void
  clearCart: () => void
  cartTotal: number
  cartCount: number
  getProductStock: (productId: number) => number
}

const CartContext = createContext<CartContextType | null>(null)

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error("useCart must be used within CartProvider")
  return ctx
}

const store: { cart: CartItem[] } = {
  cart: [],
}

function setCartWithStore(next: CartItem[]) {
  store.cart = next
  return next
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useProducts()
  const [cart, setCart] = useState<CartItem[]>(store.cart)

  const getProductStock = useCallback((productId: number) => {
    const p = products.find((p) => p.id === productId)
    return p?.stock ?? 0
  }, [products])

  const cartTotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.salePrice * item.quantity, 0)
  }, [cart])

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.quantity, 0)
  }, [cart])

  const addToCart = useCallback(
    (productId: number, name: string, salePrice: number, quantity: number) => {
      const currentStock = getProductStock(productId)
      if (quantity > currentStock) {
        return { success: false, message: `Only ${currentStock} units available` }
      }

      setCart((prev) => {
        const existing = prev.find((i) => i.productId === productId)
        const next = existing
          ? prev.map((i) =>
              i.productId === productId ? { ...i, quantity: i.quantity + quantity } : i
            )
          : [...prev, { productId, name, salePrice, quantity }]
        return setCartWithStore(next)
      })

      return { success: true }
    },
    [getProductStock]
  )

  const updateQuantity = useCallback(
    (productId: number, newQty: number) => {
      if (newQty < 1) return { success: false, message: "Quantity must be at least 1" }

      const cartItem = cart.find((i) => i.productId === productId)
      if (!cartItem) return { success: false, message: "Item not in cart" }

      const currentStock = getProductStock(productId)
      const diff = newQty - cartItem.quantity

      if (diff > 0 && diff > currentStock) {
        return { success: false, message: `Only ${currentStock} more units available` }
      }

      setCart((prev) => {
        const next = prev.map((i) =>
          i.productId === productId ? { ...i, quantity: newQty } : i
        )
        return setCartWithStore(next)
      })

      return { success: true }
    },
    [cart, getProductStock]
  )

  const removeFromCart = useCallback(
    (productId: number) => {
      setCart((prev) => {
        const next = prev.filter((i) => i.productId !== productId)
        return setCartWithStore(next)
      })
    },
    []
  )

  const clearCart = useCallback(() => {
    setCart(setCartWithStore([]))
  }, [])

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartTotal,
        cartCount,
        getProductStock,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}
