import { authFetch } from '../api'

export const adminSettingService = {
  get() {
    return authFetch('/admin/settings')
  },

  update(payload) {
    return authFetch('/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },
}
