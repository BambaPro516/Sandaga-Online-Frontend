import { authFetch } from './api'

export const cartService = {
  getMine() {
    return authFetch('/cart')
  },

  getSummary() {
    return authFetch('/cart/summary')
  },

  addItem(productId, quantity = 1) {
    return authFetch('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    })
  },

  removeItem(productId) {
    return authFetch(`/cart/items/${productId}`, {
      method: 'DELETE',
    })
  },
}
