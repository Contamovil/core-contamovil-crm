import 'server-only'

import { createAdminClient } from '@/shared/lib/supabase/admin'
import type { Tenant, TenantUser, TenantUserRole } from './types'

export const TENANTS_PAGE_SIZE = 10

export interface TenantsResult {
  tenants: Tenant[]
  total: number
  totalPages: number
}

interface AuthUserInfo {
  email: string | null
  banned: boolean
}

type AdminClient = ReturnType<typeof createAdminClient>

async function getAuthUserInfo(
  supabase: AdminClient,
  userId: string
): Promise<AuthUserInfo> {
  const { data } = await supabase.auth.admin.getUserById(userId)
  // banned_until llega en la respuesta del Admin API aunque el tipo no lo declare
  const user = data?.user as
    | { email?: string; banned_until?: string }
    | null
    | undefined

  const bannedUntil = user?.banned_until
  const banned =
    !!bannedUntil && bannedUntil !== 'none' && new Date(bannedUntil) > new Date()

  return { email: user?.email ?? null, banned }
}

export async function getTenants({
  search = '',
  page = 1,
}: {
  search?: string
  page?: number
}): Promise<TenantsResult> {
  const supabase = createAdminClient()

  let query = supabase
    .from('tenants')
    .select('id, name, owner_id, created_at, subscription_valid_until', {
      count: 'exact',
    })
    .order('created_at', { ascending: false })
    .range((page - 1) * TENANTS_PAGE_SIZE, page * TENANTS_PAGE_SIZE - 1)

  if (search) query = query.ilike('name', `%${search}%`)

  const { data, error, count } = await query
  if (error) throw new Error('Error al cargar tenants')

  const rows = data ?? []
  const tenantIds = rows.map((tenant) => tenant.id)

  const { data: profileRows } = tenantIds.length
    ? await supabase
        .from('profiles')
        .select('user_id, tenant_id, role, full_name')
        .in('tenant_id', tenantIds)
        .order('created_at')
    : { data: [] }

  const profiles = profileRows ?? []

  const userIds = new Set<string>(rows.map((tenant) => tenant.owner_id))
  for (const profile of profiles) userIds.add(profile.user_id)

  const infoEntries = await Promise.all(
    [...userIds].map(
      async (userId) =>
        [userId, await getAuthUserInfo(supabase, userId)] as const
    )
  )
  const infoByUserId = new Map(infoEntries)

  const tenants: Tenant[] = rows.map((tenant) => {
    const users: TenantUser[] = profiles
      .filter((profile) => profile.tenant_id === tenant.id)
      .map((profile) => ({
        user_id: profile.user_id,
        role: profile.role as TenantUserRole,
        full_name: profile.full_name,
        email: infoByUserId.get(profile.user_id)?.email ?? null,
        banned: infoByUserId.get(profile.user_id)?.banned ?? false,
        is_owner: profile.user_id === tenant.owner_id,
      }))

    return {
      ...tenant,
      owner_email: infoByUserId.get(tenant.owner_id)?.email ?? null,
      users,
    }
  })

  const total = count ?? 0
  return {
    tenants,
    total,
    totalPages: Math.max(1, Math.ceil(total / TENANTS_PAGE_SIZE)),
  }
}

export async function getTenantOptions(): Promise<
  Pick<Tenant, 'id' | 'name'>[]
> {
  const supabase = createAdminClient()
  const { data, error } = await supabase
    .from('tenants')
    .select('id, name')
    .order('name')

  if (error) throw new Error('Error al cargar tenants')
  return data ?? []
}
