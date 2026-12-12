// Thin client for the KejaPay backend.
// Login returns a raw { accessToken, tokenType, expiresIn }; every other endpoint
// wraps its payload as { success, message, data }.
const BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'
const KEY = 'kejapay.token'

export class ApiError extends Error {
  constructor(status, message, data) {
    super(message)
    this.status = status
    this.errorCode = data?.errorCode ?? null // business errors
    this.fields = data && !data.errorCode ? data : null // validation: { field: message }
  }
}

export const token = {
  get: () => localStorage.getItem(KEY),
  set: (t) => localStorage.setItem(KEY, t),
  clear: () => localStorage.removeItem(KEY),
}

export async function api(path, { method = 'GET', body, raw = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  const t = token.get()
  if (t) headers.Authorization = `Bearer ${t}`
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body && JSON.stringify(body) })
  const json = await res.json().catch(() => null)
  if (!res.ok) {
    if (res.status === 401 && t) token.clear()
    throw new ApiError(res.status, json?.message ?? 'Something went wrong', json?.data)
  }
  return raw ? json : json?.data
}

export const login = async (emailAddress, password) => {
  const r = await api('/api/auth/login', { method: 'POST', body: { emailAddress, password }, raw: true })
  token.set(r.accessToken)
  return r
}
