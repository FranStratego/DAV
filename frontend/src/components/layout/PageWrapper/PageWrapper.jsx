import Sidebar from './Sidebar'
import Topbar  from './Topbar'
import { useUIStore } from '@/stores/uiStore'
import styles from './PageWrapper.module.css'

const PageWrapper = ({ title, subtitle, children }) => {
  const collapsed = useUIStore((s) => s.sidebarCollapsed)

  return (
    <div className={`${styles.layout} ${collapsed ? styles.collapsed : ''}`}>
      <Sidebar />
      <div className={styles.main}>
        <Topbar title={title} subtitle={subtitle} />
        <main className={styles.content}>
          <div className={`${styles.inner} page-enter`}>
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default PageWrapper
