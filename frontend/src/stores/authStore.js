import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:        null,
      accessToken: null,
      isLoading:   false,

      setAuth: ({ user, accessToken }) => set({ user, accessToken }),
      setAccessToken: (accessToken)    => set({ accessToken }),
      setLoading: (isLoading)          => set({ isLoading }),

      logout: () => set({ user: null, accessToken: null }),

      // Helpers de permisos
      hasRole: (...roles) => roles.includes(get().user?.role),
      isSuperAdmin: () => get().user?.role === 'SUPER_ADMIN',
      isAdmin:      () => ['SUPER_ADMIN', 'ADMIN'].includes(get().user?.role),
    }),
    {
      name: 'crm-dav-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({ user: state.user, accessToken: state.accessToken }),
    }
  )
)
