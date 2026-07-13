'use server'

import { revalidatePath } from 'next/cache'
import { requireCrmAdmin } from '@/auth/guards'
import { createAdminClient } from '@/shared/lib/supabase/admin'
import type { ActionState } from '@/shared/types/action'

function fail(error: string): ActionState {
  return { ok: false, error }
}

function revalidateClientViews() {
  revalidatePath('/clients')
  revalidatePath('/dashboard')
}

interface ClientFields {
  tenant_id: string
  name: string
  phone: string
  document: string | null
  email: string | null
  status: 'active' | 'inactive'
}

function parseClientFields(formData: FormData): ClientFields | string {
  const tenant_id = String(formData.get('tenant_id') ?? '').trim()
  const name = String(formData.get('name') ?? '').trim()
  const phone = String(formData.get('phone') ?? '').trim()
  const document = String(formData.get('document') ?? '').trim() || null
  const email = String(formData.get('email') ?? '').trim() || null
  const status =
    String(formData.get('status') ?? 'active') === 'inactive'
      ? ('inactive' as const)
      : ('active' as const)

  if (!tenant_id) return 'Selecciona un tenant'
  if (!name) return 'El nombre es obligatorio'
  if (!phone) return 'El teléfono es obligatorio'

  return { tenant_id, name, phone, document, email, status }
}

function mapClientError(code: string | undefined): string {
  if (code === '23505') return 'Ya existe un cliente con ese teléfono'
  return 'No se pudo guardar el cliente. Intenta nuevamente.'
}

export async function createClient(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireCrmAdmin()

  const fields = parseClientFields(formData)
  if (typeof fields === 'string') return fail(fields)

  const supabase = createAdminClient()
  const { error } = await supabase.from('customers').insert(fields)

  if (error) return fail(mapClientError(error.code))

  revalidateClientViews()
  return { ok: true, error: null }
}

export async function updateClient(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireCrmAdmin()

  const id = String(formData.get('id') ?? '')
  if (!id) return fail('Cliente no encontrado')

  const fields = parseClientFields(formData)
  if (typeof fields === 'string') return fail(fields)

  const supabase = createAdminClient()
  const { error } = await supabase.from('customers').update(fields).eq('id', id)

  if (error) return fail(mapClientError(error.code))

  revalidateClientViews()
  return { ok: true, error: null }
}

export async function deleteClient(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireCrmAdmin()

  const id = String(formData.get('id') ?? '')
  if (!id) return fail('Cliente no encontrado')

  // Soft delete: el POS puede referenciar clientes en ventas históricas
  const supabase = createAdminClient()
  const { error } = await supabase
    .from('customers')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id)

  if (error) return fail('No se pudo eliminar el cliente')

  revalidateClientViews()
  return { ok: true, error: null }
}
