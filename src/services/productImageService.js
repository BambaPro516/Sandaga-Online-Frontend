import { authFetch } from './api'

export const productImageService = {
  create({ productId, url, altText, sortOrder, isPrimary }) {
    return authFetch('/product-images', {
      method: 'POST',
      body: JSON.stringify({ productId, url, altText, sortOrder, isPrimary }),
    })
  },

  update(id, patch) {
    return authFetch(`/product-images/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    })
  },

  remove(id) {
    return authFetch(`/product-images/${id}`, { method: 'DELETE' })
  },
}
