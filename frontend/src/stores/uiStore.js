import { create } from 'zustand'

export const useUIStore = create((set) => ({
  sidebarCollapsed: false,
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),

  activeModule: null,
  setActiveModule: (mod) => set({ activeModule: mod }),

  globalLoading: false,
  setGlobalLoading: (v) => set({ globalLoading: v }),
}))
