import { authFetch } from '../api'

function buildQuery(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v)
  })
  const s = qs.toString()
  return s ? `?${s}` : ''
}

export const adminUserService = {
  async list(params = {}) {
    const payload = await authFetch(`/admin/users${buildQuery(params)}`)
    const users = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : []
    const pagination = payload?.pagination || {
      page: 1,
      limit: users.length,
      total: users.length,
      totalPages: 1,
    }
    return { users, pagination }
  },

  getOne(id) {
    return authFetch(`/admin/users/${id}`)
  },

  create(payload) {
    return authFetch('/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  update(id, payload) {
    return authFetch(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  remove(id) {
    return authFetch(`/admin/users/${id}`, { method: 'DELETE' })
  },
}
