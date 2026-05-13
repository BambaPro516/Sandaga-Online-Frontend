import { apiFetch } from './api'

function unwrap(res) {
  if (Array.isArray(res)) return res
  if (res && Array.isArray(res.data)) return res.data
  return []
}

export const brandService = {
  getAll() {
    return apiFetch('/brands').then(unwrap)
  },
}
