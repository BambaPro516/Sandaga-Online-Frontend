import { apiFetch } from './api'

function unwrap(res) {
  if (Array.isArray(res)) return res
  if (res && Array.isArray(res.data)) return res.data
  return []
}

export const categoryService = {
  getAll() {
    return apiFetch('/categories').then(unwrap)
  },
}
