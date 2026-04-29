import { Menu, Bell, Search } from 'lucide-react'
import { useUIStore } from '@/stores/uiStore'
import { useAuth } from '@/hooks/useAuth'
import Avatar from '@/components/ui/Avatar'
import styles from './Topbar.module.css'

const Topbar = ({ title, subtitle }) => {
  const toggle    = useUIStore((s) => s.toggleSidebar)
  const { user }  = useAuth()

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>
        <button className={styles.menuBtn} onClick={toggle} aria-label="Menú">
          <Menu size={20} />
        </button>
        <div className={styles.pageTitle}>
          {title    && <h1 className={styles.title}>{title}</h1>}
          {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
        </div>
      </div>

      <div className={styles.right}>
        {/* Búsqueda global (placeholder — se expandirá con Command Palette) */}
        <button className={styles.searchBtn} aria-label="Buscar">
          <Search size={16} />
          <span className={styles.searchHint}>Buscar… <kbd>⌘K</kbd></span>
        </button>

        {/* Notificaciones */}
        <button className={styles.iconBtn} aria-label="Notificaciones">
          <Bell size={18} />
          <span className={styles.notifDot} />
        </button>

        {/* Avatar */}
        <Avatar
          name={`${user?.nombre ?? ''} ${user?.apellidos ?? ''}`}
          src={user?.avatarUrl}
          size="sm"
        />
      </div>
    </header>
  )
}

export default Topbar
