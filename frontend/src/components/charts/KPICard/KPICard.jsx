import { TrendingUp, TrendingDown } from 'lucide-react'
import styles from './KPICard.module.css'

const KPICard = ({ title, value, subtitle, icon: Icon, trend, trendValue, color = 'accent' }) => {
  const isPositive = trend === 'up'
  return (
    <div className={`${styles.card} ${styles[color]}`}>
      <div className={styles.top}>
        <div className={styles.info}>
          <span className={styles.title}>{title}</span>
          <span className={styles.value}>{value}</span>
          {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
        </div>
        {Icon && (
          <div className={styles.iconWrap}>
            <Icon size={22} />
          </div>
        )}
      </div>
      {trendValue !== undefined && (
        <div className={`${styles.trend} ${isPositive ? styles.trendUp : styles.trendDown}`}>
          {isPositive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          <span>{trendValue}</span>
          <span className={styles.trendLabel}>vs mes anterior</span>
        </div>
      )}
    </div>
  )
}

export default KPICard
