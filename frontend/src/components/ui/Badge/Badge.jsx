import { STATUS_LABELS } from '@/utils/constants'
import styles from './Badge.module.css'

const variantMap = {
  ACTIVE:   'success',
  INACTIVE: 'default',
  PENDING:  'warning',
  BLOCKED:  'error',
  SUPER_ADMIN: 'accent',
  ADMIN:       'accent',
  SUPERVISOR:  'info',
  OPERADOR:    'info',
  VIEWER:      'default',
}

const Badge = ({ value, label, variant, dot = false }) => {
  const resolvedVariant = variant || variantMap[value] || 'default'
  const resolvedLabel   = label  || STATUS_LABELS[value] || value

  return (
    <span className={`${styles.badge} ${styles[resolvedVariant]}`}>
      {dot && <span className={styles.dot} />}
      {resolvedLabel}
    </span>
  )
}

export default Badge
