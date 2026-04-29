import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { PrivateRoute, PublicOnlyRoute, RoleGuard } from './Guards'
import Spinner from '@/components/ui/Spinner'
import styles from './Guards.module.css'

const Fallback = () => <div className={styles.center}><Spinner size="lg" /></div>
const lazy$ = (fn) => {
  const C = lazy(fn)
  return (props) => <Suspense fallback={<Fallback />}><C {...props} /></Suspense>
}

// ── Lazy imports ─────────────────────────────────────────────────────────────
const Login          = lazy$(() => import('@/modules/auth/Login'))
const Dashboard      = lazy$(() => import('@/modules/dashboard/Dashboard'))
const ConfigMaestra  = lazy$(() => import('@/modules/config/ConfigMaestra'))
const Users          = lazy$(() => import('@/modules/users/Users'))
const SalesModule    = lazy$(() => import('@/modules/sales/Sales'))
const ActivationsModule = lazy$(() => import('@/modules/activations/Activations'))
const CXModule       = lazy$(() => import('@/modules/cx/CX'))
const WorkplansModule = lazy$(() => import('@/modules/workplans/Workplans'))
const FinanceModule  = lazy$(() => import('@/modules/finance/Finance'))
const Protocol9      = lazy$(() => import('@/modules/protocol9/Protocol9'))
const Companies      = lazy$(() => import('@/modules/companies/Companies'))

const router = createBrowserRouter([
  // ── Rutas públicas (solo sin sesión) ─────────────────────────────────────
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <Login /> },
    ],
  },

  // ── Rutas privadas ────────────────────────────────────────────────────────
  {
    element: <PrivateRoute />,
    children: [
      { path: '/dashboard',   element: <Dashboard /> },
      { path: '/config',      element: <ConfigMaestra /> },
      { path: '/sales',       element: <SalesModule /> },
      { path: '/activations', element: <ActivationsModule /> },
      { path: '/cx',          element: <CXModule /> },
      { path: '/workplans',   element: <WorkplansModule /> },
      { path: '/finance',     element: <FinanceModule /> },
      { path: '/protocol9',   element: <Protocol9 /> },
      { path: '/users',       element: <Users /> },
      {
        path: '/companies',
        element: (
          <RoleGuard roles={['SUPER_ADMIN']}>
            <Companies />
          </RoleGuard>
        ),
      },
    ],
  },

  // ── Fallbacks ─────────────────────────────────────────────────────────────
  { path: '/',   element: <Navigate to="/dashboard" replace /> },
  { path: '*',   element: <Navigate to="/dashboard" replace /> },
])

const AppRouter = () => <RouterProvider router={router} />
export default AppRouter
