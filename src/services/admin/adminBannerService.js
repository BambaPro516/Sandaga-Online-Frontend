import { authFetch } from '../api'

function buildQuery(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v)
  })
  const s = qs.toString()
  return s ? `?${s}` : ''
}

export const adminBannerService = {
  async list(params = {}) {
    const payload = await authFetch(`/admin/banners${buildQuery(params)}`)
    const banners = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : []
    const pagination = payload?.pagination || {
      page: 1,
      limit: banners.length,
      total: banners.length,
      totalPages: 1,
    }
    return { banners, pagination }
  },

  getOne(id) {
    return authFetch(`/admin/banners/${id}`)
  },

  create(payload) {
    return authFetch('/admin/banners', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  update(id, payload) {
    return authFetch(`/admin/banners/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  remove(id) {
    return authFetch(`/admin/banners/${id}`, { method: 'DELETE' })
  },
}
