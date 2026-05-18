import { authFetch } from '../api'

function buildQuery(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v)
  })
  const s = qs.toString()
  return s ? `?${s}` : ''
}

export const adminPickupPointService = {
  async list(params = {}) {
    const payload = await authFetch(`/admin/pickup-points${buildQuery(params)}`)
    const pickupPoints = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : []
    const pagination = payload?.pagination || {
      page: 1,
      limit: pickupPoints.length,
      total: pickupPoints.length,
      totalPages: 1,
    }
    return { pickupPoints, pagination }
  },

  getOne(id) {
    return authFetch(`/admin/pickup-points/${id}`)
  },

  create(payload) {
    return authFetch('/admin/pickup-points', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  update(id, payload) {
    return authFetch(`/admin/pickup-points/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  remove(id) {
    return authFetch(`/admin/pickup-points/${id}`, { method: 'DELETE' })
  },
}
