import { authFetch } from './api'

export const orderService = {
  getMine() {
    return authFetch('/my-orders')
  },

  getOne(id) {
    return authFetch(`/my-orders/${id}`)
  },

  checkout(payload) {
    return authFetch('/my-orders/checkout', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  cancel(id) {
    return authFetch(`/my-orders/${id}/cancel`, {
      method: 'POST',
    })
  },
}
