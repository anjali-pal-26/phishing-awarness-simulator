// Thin fetch wrapper for the Hookwise REST API.
const BASE = (import.meta.env.VITE_API_URL || '') + '/api'
const TOKEN_KEY = 'hookwise_token'

export const tokenStore = {
  get() { try { return localStorage.getItem(TOKEN_KEY) } catch { return null } },
  set(t) { try { localStorage.setItem(TOKEN_KEY, t) } catch { /* ignore */ } },
  clear() { try { localStorage.removeItem(TOKEN_KEY) } catch { /* ignore */ } },
}

function errorMessage(data, status) {
  if (!data) return `Request failed (${status})`
  if (typeof data.detail === 'string') return data.detail
  if (Array.isArray(data.detail)) {
    return data.detail.map(d => `${(d.loc || []).slice(-1)[0] ?? ''}: ${d.msg}`.replace(/^: /, '')).join(' · ')
  }
  return `Request failed (${status})`
}

export async function api(path, { method = 'GET', body, raw = false } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  const token = tokenStore.get()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined })
  if (res.status === 401 && token) {
    tokenStore.clear()
    window.dispatchEvent(new Event('hookwise:logout'))
  }
  if (raw) {
    if (!res.ok) throw new Error(`Request failed (${res.status})`)
    return res
  }
  if (res.status === 204) return null
  const isJson = (res.headers.get('content-type') || '').includes('application/json')
  const data = isJson ? await res.json() : null
  if (!res.ok) throw new Error(errorMessage(data, res.status))
  return data
}

export const get = (p) => api(p)
export const post = (p, body = {}) => api(p, { method: 'POST', body })
export const put = (p, body) => api(p, { method: 'PUT', body })
export const patch = (p, body) => api(p, { method: 'PATCH', body })
export const del = (p) => api(p, { method: 'DELETE' })
