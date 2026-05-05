import { apiFetch } from './api'

// Backend list endpoint returns { data: [...], pagination: {...} } (after the
// outer success/message wrapper is stripped). Normalize both shapes here.
function unwrapList(res) {
  if (Array.isArray(res)) return res
  if (res && Array.isArray(res.data)) return res.data
  return []
}

export const pickupPointService = {
  getAll() {
    return apiFetch('/pickup-points').then(unwrapList)
  },
}
