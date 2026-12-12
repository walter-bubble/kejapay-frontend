import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, login, token } from '../lib/api.js'

const Ctx = createContext(null)
export const useAuth = () => useContext(Ctx)
export const homeFor = (role) => (role === 'LANDLORD' ? '/landlord' : '/tenant')

// The JWT carries { authorities: ["ROLE_TENANT"], exp } — decoded only to read expiry.
function expiry(t) {
  try {
    const p = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))
    return p.exp * 1000
  } catch { return 0 }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!!token.get())

  const signOut = useCallback(() => { token.clear(); setUser(null) }, [])

  const load = useCallback(async () => {
    const t = token.get()
    if (!t || expiry(t) < Date.now()) { signOut(); setLoading(false); return null }
    try {
      const me = await api('/api/auth/me')
      setUser(me)
      return me
    } catch { signOut(); return null } finally { setLoading(false) }
  }, [signOut])

  useEffect(() => { load() }, [load])

  // Log out automatically when the 1-hour token expires.
  useEffect(() => {
    const t = token.get()
    if (!user || !t) return
    const id = setTimeout(signOut, Math.max(expiry(t) - Date.now(), 0))
    return () => clearTimeout(id)
  }, [user, signOut])

  const signIn = async (email, password) => { await login(email, password); return load() }

  return <Ctx.Provider value={{ user, loading, signIn, signOut }}>{children}</Ctx.Provider>
}
