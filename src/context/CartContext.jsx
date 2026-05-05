import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { cartService } from '../services/cartService'
import { adaptProduct } from '../services/adapters'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

const GUEST_KEY = 'buurelec_guest_cart'

// Render shape used across the app (ProductCard, CartPage, DealsSection, ProductDetail).
// `id` is the product id — existing components rely on it for keys and equality checks.
// `cartItemId` is the backend cart_item id (only present when authenticated).
function fromBackendItem(backendItem) {
  const product = adaptProduct(backendItem.product)
  return {
    ...product,
    quantity: backendItem.quantity,
    cartItemId: backendItem.id,
  }
}

function readGuest() {
  try {
    const raw = localStorage.getItem(GUEST_KEY)
    const arr = raw ? JSON.parse(raw) : []
    return Array.isArray(arr) ? arr : []
  } catch {
    return []
  }
}

function writeGuest(items) {
  try {
    localStorage.setItem(GUEST_KEY, JSON.stringify(items))
  } catch {
    // storage full / disabled — safe to ignore
  }
}

function clearGuest() {
  try {
    localStorage.removeItem(GUEST_KEY)
  } catch {
    // ignore
  }
}

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [items, setItems] = useState(() => readGuest())
  const [loading, setLoading] = useState(false)
  const mergedOnceRef = useRef(false)

  // Persist guest cart whenever it changes (only in guest mode).
  useEffect(() => {
    if (!isAuthenticated) writeGuest(items)
  }, [items, isAuthenticated])

  const reloadFromBackend = useCallback(async () => {
    setLoading(true)
    try {
      const cart = await cartService.getMine()
      const list = Array.isArray(cart?.items) ? cart.items : []
      setItems(list.map(fromBackendItem))
    } catch {
      // Leave existing state on failure; user still sees optimistic view.
    } finally {
      setLoading(false)
    }
  }, [])

  // On login: merge guest items into backend, then load authoritative cart.
  // On logout: clear local state and wipe guest cart.
  useEffect(() => {
    if (isAuthenticated) {
      if (mergedOnceRef.current) return
      mergedOnceRef.current = true
      ;(async () => {
        const guestItems = readGuest()
        if (guestItems.length > 0) {
          clearGuest()
          try {
            await Promise.all(
              guestItems.map((it) =>
                cartService.addItem(it.id, it.quantity).catch(() => null),
              ),
            )
          } catch {
            // fall through — reload will reflect whatever stuck
          }
        }
        await reloadFromBackend()
      })()
    } else {
      mergedOnceRef.current = false
      setItems(readGuest())
    }
  }, [isAuthenticated, reloadFromBackend])

  const addToCart = useCallback(
    async (product, quantity = 1) => {
      // Optimistic local update (works for both modes).
      setItems((prev) => {
        const existing = prev.find((i) => i.id === product.id)
        if (existing) {
          return prev.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + quantity } : i,
          )
        }
        return [...prev, { ...product, quantity }]
      })

      if (!isAuthenticated) return
      try {
        await cartService.addItem(product.id, quantity)
        await reloadFromBackend()
      } catch {
        await reloadFromBackend()
      }
    },
    [isAuthenticated, reloadFromBackend],
  )

  const removeFromCart = useCallback(
    async (productId) => {
      setItems((prev) => prev.filter((i) => i.id !== productId))

      if (!isAuthenticated) return
      try {
        await cartService.removeItem(productId)
      } catch {
        await reloadFromBackend()
      }
    },
    [isAuthenticated, reloadFromBackend],
  )

  const updateQuantity = useCallback(
    async (productId, quantity) => {
      if (quantity <= 0) {
        await removeFromCart(productId)
        return
      }
      const current = items.find((i) => i.id === productId)
      if (!current) return
      const delta = quantity - current.quantity
      if (delta === 0) return

      setItems((prev) =>
        prev.map((i) => (i.id === productId ? { ...i, quantity } : i)),
      )

      if (!isAuthenticated) return

      try {
        if (delta > 0) {
          await cartService.addItem(productId, delta)
        } else {
          // Backend only supports increment via POST. To decrease, remove then
          // re-add at the target quantity.
          await cartService.removeItem(productId)
          await cartService.addItem(productId, quantity)
        }
      } finally {
        await reloadFromBackend()
      }
    },
    [items, isAuthenticated, removeFromCart, reloadFromBackend],
  )

  const clearCart = useCallback(async () => {
    const snapshot = items
    setItems([])
    if (!isAuthenticated) {
      clearGuest()
      return
    }
    try {
      await Promise.all(
        snapshot.map((i) => cartService.removeItem(i.id).catch(() => null)),
      )
    } catch {
      await reloadFromBackend()
    }
  }, [items, isAuthenticated, reloadFromBackend])

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const value = useMemo(
    () => ({
      items,
      loading,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      reload: reloadFromBackend,
      totalItems,
      totalPrice,
    }),
    [
      items,
      loading,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      reloadFromBackend,
      totalItems,
      totalPrice,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
