import { apiFetch } from './api'

export const settingsService = {
  get() {
    return apiFetch('/settings')
  },
}
