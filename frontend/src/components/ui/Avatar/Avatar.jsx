import styles from './Avatar.module.css'

const getInitials = (name = '') =>
  name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()

const Avatar = ({ name, src, size = 'md', className = '' }) => (
  <div className={`${styles.avatar} ${styles[size]} ${className}`}>
    {src
      ? <img src={src} alt={name} className={styles.img} />
      : <span className={styles.initials}>{getInitials(name)}</span>
    }
  </div>
)

export default Avatar
