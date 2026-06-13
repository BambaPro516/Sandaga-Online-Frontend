import { authFetch } from '../api'

function buildQuery(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v)
  })
  const s = qs.toString()
  return s ? `?${s}` : ''
}

export const adminDealService = {
  async list(params = {}) {
    const payload = await authFetch(`/admin/deals${buildQuery(params)}`)
    const deals = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : []
    const pagination = payload?.pagination || {
      page: 1,
      limit: deals.length,
      total: deals.length,
      totalPages: 1,
    }
    return { deals, pagination }
  },

  getOne(id) {
    return authFetch(`/admin/deals/${id}`)
  },

  create(payload) {
    return authFetch('/admin/deals', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  update(id, payload) {
    return authFetch(`/admin/deals/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  remove(id) {
    return authFetch(`/admin/deals/${id}`, { method: 'DELETE' })
  },

  addProduct(dealId, { productId, dealPrice }) {
    return authFetch(`/admin/deals/${dealId}/products`, {
      method: 'POST',
      body: JSON.stringify({ productId, dealPrice }),
    })
  },

  updateProduct(dealId, productId, { dealPrice }) {
    return authFetch(`/admin/deals/${dealId}/products/${productId}`, {
      method: 'PUT',
      body: JSON.stringify({ dealPrice }),
    })
  },

  removeProduct(dealId, productId) {
    return authFetch(`/admin/deals/${dealId}/products/${productId}`, {
      method: 'DELETE',
    })
  },
}
