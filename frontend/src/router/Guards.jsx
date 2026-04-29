import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import Spinner from '@/components/ui/Spinner'
import styles from './Guards.module.css'

/** Redirige a /login si no hay sesión */
export const PrivateRoute = () => {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return (
    <div className={styles.center}><Spinner size="lg" /></div>
  )
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

/** Redirige a /dashboard si ya hay sesión (para /login) */
export const PublicOnlyRoute = () => {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Outlet />
}

/** Verifica rol específico */
export const RoleGuard = ({ roles = [], children }) => {
  const { user } = useAuth()
  if (!roles.includes(user?.role)) return <Navigate to="/dashboard" replace />
  return children
}
