import { useAuthStore } from '@/stores/authStore'

export const useAuth = () => {
  const user        = useAuthStore((s) => s.user)
  const accessToken = useAuthStore((s) => s.accessToken)
  const isLoading   = useAuthStore((s) => s.isLoading)
  const setAuth     = useAuthStore((s) => s.setAuth)
  const logout      = useAuthStore((s) => s.logout)
  const hasRole     = useAuthStore((s) => s.hasRole)
  const isAdmin     = useAuthStore((s) => s.isAdmin)
  const isSuperAdmin = useAuthStore((s) => s.isSuperAdmin)

  return {
    user,
    accessToken,
    isLoading,
    isAuthenticated: !!accessToken && !!user,
    setAuth,
    logout,
    hasRole,
    isAdmin,
    isSuperAdmin,
  }
}
