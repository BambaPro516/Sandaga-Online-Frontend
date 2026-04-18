import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { wishlistService } from '../services/wishlistService'
import { adaptProduct } from '../services/adapters'
import { useAuth } from './AuthContext'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { isAuthenticated } = useAuth()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const loadWishlist = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const raw = await wishlistService.getMine()
      const list = Array.isArray(raw) ? raw : []
      setItems(
        list.map((item) => ({
          id: item.id,
          productId: item.productId,
          product: item.product ? adaptProduct(item.product) : null,
        })),
      )
    } catch (e) {
      setError(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated) {
      loadWishlist()
    } else {
      setItems([])
    }
  }, [isAuthenticated, loadWishlist])

  const isInWishlist = useCallback(
    (productId) => items.some((i) => i.productId === productId),
    [items],
  )

  const addItem = useCallback(async (product) => {
    // optimistic
    setItems((prev) =>
      prev.some((i) => i.productId === product.id)
        ? prev
        : [...prev, { id: `tmp-${product.id}`, productId: product.id, product }],
    )
    try {
      const saved = await wishlistService.add(product.id)
      setItems((prev) =>
        prev.map((i) =>
          i.productId === product.id
            ? {
                id: saved.id,
                productId: saved.productId,
                product: saved.product ? adaptProduct(saved.product) : product,
              }
            : i,
        ),
      )
    } catch (e) {
      setItems((prev) => prev.filter((i) => i.productId !== product.id))
      throw e
    }
  }, [])

  const removeItem = useCallback(async (productId) => {
    const snapshot = items
    setItems((prev) => prev.filter((i) => i.productId !== productId))
    try {
      await wishlistService.remove(productId)
    } catch (e) {
      setItems(snapshot)
      throw e
    }
  }, [items])

  const toggle = useCallback(
    async (product) => {
      if (isInWishlist(product.id)) {
        await removeItem(product.id)
      } else {
        await addItem(product)
      }
    },
    [isInWishlist, addItem, removeItem],
  )

  const value = useMemo(
    () => ({
      items,
      count: items.length,
      loading,
      error,
      isInWishlist,
      addItem,
      removeItem,
      toggle,
      reload: loadWishlist,
    }),
    [items, loading, error, isInWishlist, addItem, removeItem, toggle, loadWishlist],
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export const useWishlist = () => {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider')
  return ctx
}
