import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Settings, Users, TrendingUp, Zap,
  HeartHandshake, ClipboardList, DollarSign, FileText,
  ChevronLeft, ChevronRight, LogOut, Building2
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useUIStore } from '@/stores/uiStore'
import { authService } from '@/services'
import Avatar from '@/components/ui/Avatar'
import styles from './Sidebar.module.css'

const NAV_ITEMS = [
  { to: '/dashboard',    icon: LayoutDashboard, label: 'Dashboard',           module: 'dashboard' },
  { to: '/config',       icon: Settings,        label: 'Config. Maestra',      module: 'config'  },
  { to: '/sales',        icon: TrendingUp,      label: 'Captación y Ventas',   module: 'sales'   },
  { to: '/activations',  icon: Zap,             label: 'Activaciones',         module: 'activations' },
  { to: '/cx',           icon: HeartHandshake,  label: 'Experiencia Cliente',  module: 'cx'      },
  { to: '/workplans',    icon: ClipboardList,   label: 'Planes de Trabajo',    module: 'workplans' },
  { to: '/finance',      icon: DollarSign,      label: 'Operaciones Fin.',     module: 'finance' },
  { to: '/protocol9',    icon: FileText,        label: 'Protocolo 9',          module: 'protocol9' },
]

const ADMIN_ITEMS = [
  { to: '/users',     icon: Users,     label: 'Usuarios'  },
  { to: '/companies', icon: Building2, label: 'Empresas'  },
]

const Sidebar = () => {
  const { user, logout } = useAuth()
  const collapsed = useUIStore((s) => s.sidebarCollapsed)
  const toggle    = useUIStore((s) => s.toggleSidebar)
  const navigate  = useNavigate()

  const handleLogout = async () => {
    try { await authService.logout() } catch {}
    logout()
    navigate('/login')
  }

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      {/* Logo */}
      <div className={styles.logo}>
        <div className={styles.logoIcon}>D</div>
        {!collapsed && <span className={styles.logoText}>CRM <strong>DAV</strong></span>}
      </div>

      {/* Navegación principal */}
      <nav className={styles.nav}>
        <span className={styles.navSection}>{!collapsed && 'MÓDULOS'}</span>
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `${styles.navItem} ${isActive ? styles.active : ''}`
            }
          >
            <Icon size={18} className={styles.navIcon} />
            {!collapsed && <span className={styles.navLabel}>{label}</span>}
          </NavLink>
        ))}

        {['SUPER_ADMIN', 'ADMIN'].includes(user?.role) && (
          <>
            <span className={styles.navSection}>{!collapsed && 'ADMINISTRACIÓN'}</span>
            {ADMIN_ITEMS.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `${styles.navItem} ${isActive ? styles.active : ''}`
                }
              >
                <Icon size={18} className={styles.navIcon} />
                {!collapsed && <span className={styles.navLabel}>{label}</span>}
              </NavLink>
            ))}
          </>
        )}
      </nav>

      {/* Perfil + Logout */}
      <div className={styles.footer}>
        <div className={styles.profile}>
          <Avatar name={`${user?.nombre} ${user?.apellidos}`} src={user?.avatarUrl} size="sm" />
          {!collapsed && (
            <div className={styles.profileInfo}>
              <span className={styles.profileName}>{user?.nombre}</span>
              <span className={styles.profileRole}>{user?.role}</span>
            </div>
          )}
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout} title="Cerrar sesión">
          <LogOut size={16} />
        </button>
      </div>

      {/* Toggle */}
      <button className={styles.collapseBtn} onClick={toggle} aria-label="Colapsar sidebar">
        {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
      </button>
    </aside>
  )
}

export default Sidebar
