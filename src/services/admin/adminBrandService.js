import { authFetch } from '../api'

function buildQuery(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v)
  })
  const s = qs.toString()
  return s ? `?${s}` : ''
}

export const adminBrandService = {
  async list(params = {}) {
    const payload = await authFetch(`/admin/brands${buildQuery(params)}`)
    const brands = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : []
    const pagination = payload?.pagination || {
      page: 1,
      limit: brands.length,
      total: brands.length,
      totalPages: 1,
    }
    return { brands, pagination }
  },

  getOne(idOrSlug) {
    return authFetch(`/admin/brands/${idOrSlug}`)
  },

  create(payload) {
    return authFetch('/admin/brands', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  update(id, payload) {
    return authFetch(`/admin/brands/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  remove(id) {
    return authFetch(`/admin/brands/${id}`, { method: 'DELETE' })
  },
}
