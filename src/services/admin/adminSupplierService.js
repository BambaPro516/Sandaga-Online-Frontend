import { authFetch } from '../api'

function buildQuery(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.append(k, v)
  })
  const s = qs.toString()
  return s ? `?${s}` : ''
}

// Backend uses this exact string to identify the fallback supplier — DELETE
// re-assigns products to it and it cannot be deleted or renamed.
export const CASUAL_SUPPLIER_NAME = 'Casual'

export const adminSupplierService = {
  async list(params = {}) {
    const payload = await authFetch(`/admin/suppliers${buildQuery(params)}`)
    const suppliers = Array.isArray(payload?.data)
      ? payload.data
      : Array.isArray(payload)
        ? payload
        : []
    const pagination = payload?.pagination || {
      page: 1,
      limit: suppliers.length,
      total: suppliers.length,
      totalPages: 1,
    }
    return { suppliers, pagination }
  },

  getOne(id) {
    return authFetch(`/admin/suppliers/${id}`)
  },

  create(payload) {
    return authFetch('/admin/suppliers', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  update(id, payload) {
    return authFetch(`/admin/suppliers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  remove(id) {
    return authFetch(`/admin/suppliers/${id}`, { method: 'DELETE' })
  },
}
