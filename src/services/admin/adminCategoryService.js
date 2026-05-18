import { authFetch } from '../api'

function buildQuery(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v)
  })
  const s = qs.toString()
  return s ? `?${s}` : ''
}

export const adminCategoryService = {
  async list(params = {}) {
    const payload = await authFetch(`/admin/categories${buildQuery(params)}`)
    const categories = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : []
    const pagination = payload?.pagination || {
      page: 1,
      limit: categories.length,
      total: categories.length,
      totalPages: 1,
    }
    return { categories, pagination }
  },

  getOne(idOrSlug) {
    return authFetch(`/admin/categories/${idOrSlug}`)
  },

  create(payload) {
    return authFetch('/admin/categories', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  update(id, payload) {
    return authFetch(`/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  remove(id) {
    return authFetch(`/admin/categories/${id}`, { method: 'DELETE' })
  },
}
