import { authFetch } from '../api'

function buildQuery(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v)
  })
  const s = qs.toString()
  return s ? `?${s}` : ''
}

export const adminProductService = {
  async list(params = {}) {
    const payload = await authFetch(`/admin/products${buildQuery(params)}`)
    const products = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : []
    const pagination = payload?.pagination || {
      page: 1,
      limit: products.length,
      total: products.length,
      totalPages: 1,
    }
    return { products, pagination }
  },

  getOne(idOrSlug) {
    return authFetch(`/admin/products/${idOrSlug}`)
  },

  create(payload) {
    return authFetch('/admin/products', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  update(id, payload) {
    return authFetch(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  remove(id) {
    return authFetch(`/admin/products/${id}`, { method: 'DELETE' })
  },
}
