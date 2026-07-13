import 'server-only'

import { createAdminClient } from '@/shared/lib/supabase/admin'

export interface RecentClient {
  id: string
  name: string | null
  phone: string
  created_at: string | null
  tenant: { name: string } | null
}

export interface DashboardMetrics {
  totalTenants: number
  activeTenants: number
  totalClients: number
  newClientsLast30Days: number
  recentClients: RecentClient[]
}

export async function getDashboardMetrics(): Promise<DashboardMetrics> {
  const supabase = createAdminClient()
  const today = new Date().toISOString().slice(0, 10)
  const thirtyDaysAgo = new Date(
    Date.now() - 30 * 24 * 60 * 60 * 1000
  ).toISOString()

  const [
    tenantsCount,
    activeTenantsCount,
    clientsCount,
    newClientsCount,
    recentClientsResult,
  ] = await Promise.all([
    supabase.from('tenants').select('id', { count: 'exact', head: true }),
    supabase
      .from('tenants')
      .select('id', { count: 'exact', head: true })
      .or(
        `subscription_valid_until.is.null,subscription_valid_until.gte.${today}`
      ),
    supabase
      .from('customers')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null),
    supabase
      .from('customers')
      .select('id', { count: 'exact', head: true })
      .is('deleted_at', null)
      .gte('created_at', thirtyDaysAgo),
    supabase
      .from('customers')
      .select('id, name, phone, created_at, tenant:tenants(name)')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(5),
  ])

  return {
    totalTenants: tenantsCount.count ?? 0,
    activeTenants: activeTenantsCount.count ?? 0,
    totalClients: clientsCount.count ?? 0,
    newClientsLast30Days: newClientsCount.count ?? 0,
    recentClients: (recentClientsResult.data ??
      []) as unknown as RecentClient[],
  }
}
