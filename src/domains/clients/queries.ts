import 'server-only'

import { createAdminClient } from '@/shared/lib/supabase/admin'
import type { Client } from './types'

export const CLIENTS_PAGE_SIZE = 10

export interface ClientsResult {
  clients: Client[]
  total: number
  totalPages: number
}

export async function getClients({
  search = '',
  tenantId = '',
  page = 1,
}: {
  search?: string
  tenantId?: string
  page?: number
}): Promise<ClientsResult> {
  const supabase = createAdminClient()

  let query = supabase
    .from('customers')
    .select(
      'id, tenant_id, name, phone, document, email, status, created_at, tenant:tenants(name)',
      { count: 'exact' }
    )
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .range((page - 1) * CLIENTS_PAGE_SIZE, page * CLIENTS_PAGE_SIZE - 1)

  if (tenantId) query = query.eq('tenant_id', tenantId)
  if (search) {
    const term = search.replace(/[,()]/g, ' ').trim()
    query = query.or(
      `name.ilike.%${term}%,phone.ilike.%${term}%,document.ilike.%${term}%`
    )
  }

  const { data, error, count } = await query
  if (error) throw new Error('Error al cargar clientes')

  const total = count ?? 0
  return {
    clients: (data ?? []) as unknown as Client[],
    total,
    totalPages: Math.max(1, Math.ceil(total / CLIENTS_PAGE_SIZE)),
  }
}
