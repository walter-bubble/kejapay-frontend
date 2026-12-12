import { Navigate, useLocation } from 'react-router-dom'
import { useAuth, homeFor } from '../context/AuthContext.jsx'

export default function RequireAuth({ role, children }) {
  const { user, loading } = useAuth()
  const loc = useLocation()
  if (loading) return <p className="p-10 text-taupe">Loading…</p>
  if (!user) return <Navigate to="/login" state={{ from: loc.pathname }} replace />
  if (role && user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return children
}
