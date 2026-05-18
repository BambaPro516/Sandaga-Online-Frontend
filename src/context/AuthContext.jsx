import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { authService } from '../services/authService'
import { setRefreshHandler, setSessionExpiredHandler, tokenStore } from '../services/api'

const USER_KEY = 'buurelec_user'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(USER_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(false)
  // null = not yet verified by backend; true/false = verified result
  const [isAdmin, setIsAdmin] = useState(null)
  const refreshingRef = useRef(null)

  const persistUser = (next) => {
    setUser(next)
    if (next) localStorage.setItem(USER_KEY, JSON.stringify(next))
    else localStorage.removeItem(USER_KEY)
  }

  const checkAdmin = async () => {
    try {
      await authService.verifyAdmin()
      setIsAdmin(true)
      return true
    } catch (e) {
      if (e?.status === 403) setIsAdmin(false)
      else setIsAdmin(null)
      return false
    }
  }

  const logout = async () => {
    const refreshToken = tokenStore.getRefresh()
    try {
      if (refreshToken) await authService.logout(refreshToken)
    } catch {
      // ignore network errors on logout
    }
    tokenStore.clear()
    persistUser(null)
    setIsAdmin(null)
  }

  const refreshSession = async () => {
    if (refreshingRef.current) return refreshingRef.current
    const refreshToken = tokenStore.getRefresh()
    if (!refreshToken) return false

    refreshingRef.current = (async () => {
      try {
        const data = await authService.refresh(refreshToken)
        tokenStore.set(data.accessToken, data.refreshToken)
        return true
      } catch {
        tokenStore.clear()
        persistUser(null)
        return false
      } finally {
        refreshingRef.current = null
      }
    })()

    return refreshingRef.current
  }

  useEffect(() => {
    setRefreshHandler(refreshSession)
    setSessionExpiredHandler(() => {
      tokenStore.clear()
      persistUser(null)
    })
  }, [])

  useEffect(() => {
    if (!tokenStore.getAccess()) return
    let cancelled = false
    ;(async () => {
      try {
        const profile = await authService.getMe()
        if (cancelled) return
        persistUser(profile)
        await checkAdmin()
      } catch {
        // token likely invalid; refresh flow in api.js clears session on failure
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const login = async (email, password) => {
    setLoading(true)
    try {
      const data = await authService.login(email, password)
      tokenStore.set(data.accessToken, data.refreshToken)
      persistUser(data.user)
      await checkAdmin()
      return data.user
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    setLoading(true)
    try {
      const data = await authService.register(payload)
      tokenStore.set(data.accessToken, data.refreshToken)
      persistUser(data.user)
      await checkAdmin()
      return data.user
    } finally {
      setLoading(false)
    }
  }

  const refreshProfile = async () => {
    const profile = await authService.getMe()
    persistUser(profile)
    return profile
  }

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      isAdmin,
      loading,
      login,
      register,
      logout,
      refreshProfile,
      checkAdmin,
    }),
    [user, loading, isAdmin],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
