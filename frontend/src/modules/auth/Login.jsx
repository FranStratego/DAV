import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Mail, Lock, Zap } from 'lucide-react'
import { useAuthStore } from '@/stores/authStore'
import { authService } from '@/services'
import { extractAxiosError } from '@/utils/formatters'
import Button from '@/components/ui/Button'
import Input  from '@/components/ui/Input'
import styles from './Login.module.css'

const Login = () => {
  const navigate  = useNavigate()
  const setAuth   = useAuthStore((s) => s.setAuth)
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID

  const [form,     setForm]     = useState({ email: '', password: '' })
  const [showPass, setShowPass] = useState(false)
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const handleChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return setError('Completa todos los campos.')
    setError('')
    setLoading(true)
    try {
      const { data } = await authService.login(form)
      setAuth({ user: data.data.user, accessToken: data.data.accessToken })
      navigate('/dashboard')
    } catch (err) {
      setError(extractAxiosError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = async (response) => {
    setLoading(true)
    setError('')
    try {
      const { data } = await authService.loginGoogle(response.credential)
      setAuth({ user: data.data.user, accessToken: data.data.accessToken })
      navigate('/dashboard')
    } catch (err) {
      setError(extractAxiosError(err))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    /* global google */
    if (window.google && googleClientId) {
      google.accounts.id.initialize({
        client_id: googleClientId,
        callback: handleGoogleLogin,
      })
      google.accounts.id.renderButton(
        document.getElementById('google-btn'),
        { theme: 'outline', size: 'large', width: '100%' }
      )
      // Opcional: One Tap
      // google.accounts.id.prompt()
    }
  }, [googleClientId])

  return (
    <div className={styles.page}>
      {/* Fondo animado */}
      <div className={styles.bg}>
        <div className={styles.orb1} />
        <div className={styles.orb2} />
        <div className={styles.grid} />
      </div>

      <div className={styles.card}>
        {/* Logo */}
        <div className={styles.logoRow}>
          <div className={styles.logoIcon}><Zap size={20} /></div>
          <div>
            <h1 className={styles.logoText}>CRM <span>DAV</span></h1>
            <p className={styles.logoSub}>Sistema de Gestión Empresarial</p>
          </div>
        </div>

        <div className={styles.divider} />

        <h2 className={styles.title}>Iniciar Sesión</h2>
        <p className={styles.subtitle}>Ingresa tus credenciales para continuar</p>

        <form onSubmit={handleSubmit} className={styles.form} noValidate>
          <Input
            id="login-email"
            label="Correo electrónico"
            type="email"
            name="email"
            placeholder="usuario@dav.com"
            value={form.email}
            onChange={handleChange}
            leftIcon={<Mail size={16} />}
            autoComplete="email"
            autoFocus
          />
          <Input
            id="login-password"
            label="Contraseña"
            type={showPass ? 'text' : 'password'}
            name="password"
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
            leftIcon={<Lock size={16} />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: 'inherit' }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
            autoComplete="current-password"
          />

          {error && <div className={styles.error}>{error}</div>}

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={loading}
          >
            Entrar al sistema
          </Button>
        </form>

        <div className={styles.dividerText}>o continuar con</div>

        <div id="google-btn" className={styles.googleContainer}></div>

        <p className={styles.footer}>
          ¿Problemas para acceder?{' '}
          <a href="mailto:soporte@dav.com">Contacta a soporte</a>
        </p>
      </div>
    </div>
  )
}

export default Login
