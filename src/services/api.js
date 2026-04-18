import { config } from '../config'

const BASE_URL = config.apiUrl

const TOKEN_KEY = 'buurelec_access_token'
const REFRESH_KEY = 'buurelec_refresh_token'

export const tokenStore = {
  getAccess: () => localStorage.getItem(TOKEN_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),
  set: (access, refresh) => {
    if (access) localStorage.setItem(TOKEN_KEY, access)
    if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_KEY)
  },
}

// Plug-in refresh hook. Set from AuthContext to avoid circular imports.
let refreshHandler = null
export function setRefreshHandler(fn) {
  refreshHandler = fn
}

let onSessionExpired = null
export function setSessionExpiredHandler(fn) {
  onSessionExpired = fn
}

async function rawFetch(endpoint, { auth = false, retry = true, ...options } = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  }

  if (auth) {
    const token = tokenStore.getAccess()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers })

  let payload = null
  try {
    payload = await res.json()
  } catch {
    payload = null
  }

  if (!res.ok) {
    if (res.status === 401 && auth && retry && refreshHandler) {
      const refreshed = await refreshHandler()
      if (refreshed) {
        return rawFetch(endpoint, { ...options, auth, retry: false })
      }
      if (onSessionExpired) onSessionExpired()
    }
    const err = new Error(payload?.message || `API error: ${res.status} ${res.statusText}`)
    err.status = res.status
    err.payload = payload
    throw err
  }

  return payload?.data ?? payload
}

export function apiFetch(endpoint, options = {}) {
  return rawFetch(endpoint, options)
}

export function authFetch(endpoint, options = {}) {
  return rawFetch(endpoint, { ...options, auth: true })
}
