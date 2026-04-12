import { config } from '../config'

const BASE_URL = config.apiUrl

export async function apiFetch(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`

  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  })

  if (!res.ok) {
    const error = new Error(`API error: ${res.status} ${res.statusText}`)
    error.status = res.status
    throw error
  }

  const json = await res.json()
  return json.data ?? json
}
