import PageWrapper from '@/components/layout/PageWrapper'
import KPICard from '@/components/charts/KPICard'
import { Users, TrendingUp, Zap, CheckCircle2 } from 'lucide-react'
import styles from './Dashboard.module.css'

const Dashboard = () => {
  return (
    <PageWrapper title="Dashboard" subtitle="Resumen general del CRM DAV">
      <div className={styles.grid}>
        {/* KPIs estáticos para la primera entrega */}
        <KPICard
          title="Prospectos Activos"
          value="124"
          subtitle="En el embudo de ventas"
          icon={TrendingUp}
          trend="up"
          trendValue="12%"
          color="accent"
        />
        <KPICard
          title="Nuevas Activaciones"
          value="38"
          subtitle="Últimos 30 días"
          icon={Zap}
          trend="up"
          trendValue="5%"
          color="warning"
        />
        <KPICard
          title="Satisfacción (NPS)"
          value="8.9"
          subtitle="Promedio global"
          icon={CheckCircle2}
          trend="up"
          trendValue="0.2"
          color="success"
        />
        <KPICard
          title="Usuarios"
          value="42"
          subtitle="Registrados en la plataforma"
          icon={Users}
          color="info"
        />
      </div>

      <div className={styles.chartsRow}>
        <div className="card w-full h-full" style={{ minHeight: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p className="text-muted">Espacio para gráfico de conversiones</p>
        </div>
        <div className="card w-full h-full" style={{ minHeight: '350px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <p className="text-muted">Espacio para gráfico de ingresos</p>
        </div>
      </div>
    </PageWrapper>
  )
}

export default Dashboard
