import { authFetch } from './api'

export const wishlistService = {
  getMine() {
    return authFetch('/wishlist')
  },

  add(productId) {
    return authFetch('/wishlist', {
      method: 'POST',
      body: JSON.stringify({ productId }),
    })
  },

  remove(productId) {
    return authFetch(`/wishlist/${productId}`, {
      method: 'DELETE',
    })
  },
}
