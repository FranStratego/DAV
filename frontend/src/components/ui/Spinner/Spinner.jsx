import styles from './Spinner.module.css'

const Spinner = ({ size = 'md', color = 'accent' }) => (
  <div className={`${styles.spinner} ${styles[size]} ${styles[color]}`} role="status" aria-label="Cargando…" />
)

export default Spinner
