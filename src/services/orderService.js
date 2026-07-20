import { apiFetch, authFetch } from './api'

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

  guestCheckout(payload) {
    return apiFetch('/checkout/guest', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  reverseGeocode(coordinates) {
    return apiFetch('/geocode/reverse', {
      method: 'POST',
      body: JSON.stringify(coordinates),
    })
  },
}
