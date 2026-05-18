import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function RequireAdmin({ children }) {
  const { isAuthenticated, isAdmin, checkAdmin } = useAuth()
  const location = useLocation()
  const [verifying, setVerifying] = useState(isAdmin === null)

  useEffect(() => {
    if (!isAuthenticated) {
      setVerifying(false)
      return
    }
    if (isAdmin !== null) {
      setVerifying(false)
      return
    }
    let cancelled = false
    setVerifying(true)
    ;(async () => {
      await checkAdmin()
      if (!cancelled) setVerifying(false)
    })()
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, isAdmin, checkAdmin])

  if (!isAuthenticated) {
    return <Navigate to="/account" replace state={{ from: location.pathname }} />
  }

  if (verifying || isAdmin === null) {
    return (
      <div className="flex items-center justify-center min-h-[40vh] text-sm text-muted-foreground">
        Verifying access...
      </div>
    )
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />
  }

  return children
}
