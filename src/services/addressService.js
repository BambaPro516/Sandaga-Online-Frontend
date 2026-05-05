import { apiFetch } from './api'

export const addressService = {
  create(payload) {
    return apiFetch('/addresses', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
}
