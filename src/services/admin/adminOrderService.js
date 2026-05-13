import { authFetch } from '../api'

export const adminOrderService = {
  async list(params = {}) {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.append(k, v)
    })
    const query = qs.toString()
    const payload = await authFetch(`/admin/orders${query ? `?${query}` : ''}`)
    // Backend shape: { data: [...orders], pagination: {...} }
    const orders = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : []
    const pagination = payload?.pagination || {
      page: 1,
      limit: orders.length,
      total: orders.length,
      totalPages: 1,
    }
    return { orders, pagination }
  },

  getOne(id) {
    return authFetch(`/admin/orders/${id}`)
  },

  confirm(id) {
    return authFetch(`/admin/orders/${id}/confirm`, { method: 'POST' })
  },

  process(id) {
    return authFetch(`/admin/orders/${id}/process`, { method: 'POST' })
  },

  ship(id) {
    return authFetch(`/admin/orders/${id}/ship`, { method: 'POST' })
  },

  deliver(id) {
    return authFetch(`/admin/orders/${id}/deliver`, { method: 'POST' })
  },
}
