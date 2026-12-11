import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { get, post, tokenStore } from './api'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) { setUser(null); setLoading(false); return }
    try { setUser(await get('/auth/me')) } catch { setUser(null) } finally { setLoading(false) }
  }, [])

  useEffect(() => {
    refresh()
    const onLogout = () => setUser(null)
    window.addEventListener('hookwise:logout', onLogout)
    return () => window.removeEventListener('hookwise:logout', onLogout)
  }, [refresh])

  const finish = (res) => { tokenStore.set(res.access_token); setUser(res.user); return res.user }
  const login = async (email, password) => finish(await post('/auth/login', { email, password }))
  const register = async (payload) => finish(await post('/auth/register', payload))
  const logout = () => { tokenStore.clear(); setUser(null) }

  return <AuthCtx.Provider value={{ user, loading, login, register, logout, refresh }}>{children}</AuthCtx.Provider>
}

export const useAuth = () => useContext(AuthCtx)
