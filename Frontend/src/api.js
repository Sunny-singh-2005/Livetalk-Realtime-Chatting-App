const BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')
export const WS_URL = import.meta.env.VITE_WS_URL || '/websocket'

export async function api(path, body, method = body ? 'POST' : 'GET') {
  const res = await fetch(`${BASE}/${path}`, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const text = await res.text()
  let data = text
  try { data = JSON.parse(text) } catch {}
  if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`)
  return data
}

export const getUser = () => JSON.parse(sessionStorage.getItem('loggedInUser') || 'null')
export const setUser = u => sessionStorage.setItem('loggedInUser', JSON.stringify(u))
export const logout = () => sessionStorage.removeItem('loggedInUser')
