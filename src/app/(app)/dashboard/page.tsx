import type { Metadata } from 'next'
import { Building2, CheckCircle2, UserPlus, Users } from 'lucide-react'
import { RecentClientsCard } from '@/domains/dashboard/components/RecentClientsCard'
import { StatCard } from '@/domains/dashboard/components/StatCard'
import { getDashboardMetrics } from '@/domains/dashboard/queries'
import { PageHeader } from '@/shared/components/PageHeader'

export const metadata: Metadata = {
  title: 'Dashboard — Contamóvil CRM',
}

export default async function DashboardPage() {
  const metrics = await getDashboardMetrics()

  return (
    <>
      <PageHeader>
        <PageHeader.Content>
          <PageHeader.Title>Dashboard</PageHeader.Title>
        </PageHeader.Content>
      </PageHeader>

      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          <StatCard
            icon={Building2}
            label="Total de tenants"
            value={metrics.totalTenants}
          />
          <StatCard
            icon={CheckCircle2}
            label="Tenants activos"
            value={metrics.activeTenants}
            hint="Con suscripción vigente"
          />
          <StatCard
            icon={Users}
            label="Total de clientes"
            value={metrics.totalClients}
          />
          <StatCard
            icon={UserPlus}
            label="Clientes nuevos"
            value={metrics.newClientsLast30Days}
            hint="Últimos 30 días"
          />
        </div>

        <RecentClientsCard clients={metrics.recentClients} />
      </div>
    </>
  )
}
