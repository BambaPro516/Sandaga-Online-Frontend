import { authFetch } from './api'

export const productFeatureService = {
  create({ productId, name, sortOrder }) {
    return authFetch('/product-features', {
      method: 'POST',
      body: JSON.stringify({ productId, name, sortOrder }),
    })
  },

  update(id, patch) {
    return authFetch(`/product-features/${id}`, {
      method: 'PUT',
      body: JSON.stringify(patch),
    })
  },

  remove(id) {
    return authFetch(`/product-features/${id}`, { method: 'DELETE' })
  },
}
