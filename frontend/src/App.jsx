import { Toaster } from 'react-hot-toast'
import AppRouter from './router'
import { useEffect } from 'react'
import { authService } from './services'
import { useAuthStore } from './stores/authStore'

function App() {
  const setAuth = useAuthStore((s) => s.setAuth)

  useEffect(() => {
    // Intentar restaurar sesión si hay token en cookie
    const initAuth = async () => {
      try {
        const { data } = await authService.refresh()
        const token = data.data.accessToken
        const { data: userRes } = await authService.me()
        setAuth({ user: userRes.data, accessToken: token })
      } catch (e) {
        // Ignoramos el error, el usuario no está logueado
      }
    }
    initAuth()
  }, [setAuth])

  return (
    <>
      <AppRouter />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--color-bg-elevated)',
            color: 'var(--color-text-primary)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            fontSize: 'var(--text-sm)',
          },
          success: { iconTheme: { primary: 'var(--color-success)', secondary: '#fff' } },
          error: { iconTheme: { primary: 'var(--color-error)', secondary: '#fff' } },
        }}
      />
    </>
  )
}

export default App
