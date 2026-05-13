import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export function isAdminUser(user) {
  if (!user) return false
  if (user.isAdmin === true) return true
  const role = (user.role || user.userRole || '').toString().toUpperCase()
  return role === 'ADMIN' || role === 'SUPER_ADMIN'
}

export default function RequireAdmin({ children }) {
  const { isAuthenticated, user } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/account" replace state={{ from: location.pathname }} />
  }
  if (!isAdminUser(user)) {
    return <Navigate to="/" replace />
  }
  return children
}
