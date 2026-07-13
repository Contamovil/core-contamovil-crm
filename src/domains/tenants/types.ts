export type TenantUserRole = 'admin' | 'vendedor'

export interface TenantUser {
  user_id: string
  role: TenantUserRole
  full_name: string | null
  email: string | null
  /** Baneado en Auth (no puede iniciar sesión) */
  banned: boolean
  is_owner: boolean
}

export interface Tenant {
  id: string
  name: string
  owner_id: string
  created_at: string | null
  subscription_valid_until: string | null
  owner_email: string | null
  users: TenantUser[]
}

export type TenantStatus = 'active' | 'expired'

/**
 * Estado derivado: un tenant está activo si no tiene fecha de vencimiento
 * o si su suscripción sigue vigente (comparación por fecha YYYY-MM-DD).
 */
export function getTenantStatus(
  tenant: Pick<Tenant, 'subscription_valid_until'>
): TenantStatus {
  if (!tenant.subscription_valid_until) return 'active'
  const today = new Date().toISOString().slice(0, 10)
  return tenant.subscription_valid_until >= today ? 'active' : 'expired'
}
