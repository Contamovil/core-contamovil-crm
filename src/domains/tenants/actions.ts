'use server'

import { revalidatePath } from 'next/cache'
import { getAllowedEmails, requireCrmAdmin } from '@/auth/guards'
import { buildSubscriptionAlertEmail } from '@/domains/tenants/email'
import { sendEmail } from '@/shared/lib/email'
import { createAdminClient } from '@/shared/lib/supabase/admin'
import type { ActionState } from '@/shared/types/action'

// Ban "permanente" en Supabase Auth: 10 años
const BAN_DURATION = '87600h'

function fail(error: string): ActionState {
  return { ok: false, error }
}

function revalidateTenantViews() {
  revalidatePath('/tenants')
  revalidatePath('/clients')
  revalidatePath('/dashboard')
}

export async function createTenant(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireCrmAdmin()

  const name = String(formData.get('name') ?? '').trim()
  const ownerEmail = String(formData.get('owner_email') ?? '').trim()
  const ownerPassword = String(formData.get('owner_password') ?? '')
  const subscriptionValidUntil =
    String(formData.get('subscription_valid_until') ?? '').trim() || null

  if (!name || !ownerEmail || !ownerPassword) {
    return fail('Completa el nombre, email y contraseña del dueño')
  }
  if (ownerPassword.length < 8) {
    return fail('La contraseña debe tener al menos 8 caracteres')
  }

  const supabase = createAdminClient()

  // El trigger handle_new_user crea el tenant con store_name,
  // y handle_new_tenant crea el profile admin del dueño.
  const { data, error } = await supabase.auth.admin.createUser({
    email: ownerEmail,
    password: ownerPassword,
    email_confirm: true,
    user_metadata: { store_name: name },
  })

  if (error || !data.user) {
    if (error?.message.includes('already been registered')) {
      return fail('Ya existe un usuario con ese email')
    }
    return fail('No se pudo crear el tenant. Intenta nuevamente.')
  }

  if (subscriptionValidUntil) {
    await supabase
      .from('tenants')
      .update({ subscription_valid_until: subscriptionValidUntil })
      .eq('owner_id', data.user.id)
  }

  revalidateTenantViews()
  return { ok: true, error: null }
}

export async function updateTenantUser(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireCrmAdmin()

  const userId = String(formData.get('user_id') ?? '')
  const tenantId = String(formData.get('tenant_id') ?? '')
  const fullName = String(formData.get('full_name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const role =
    String(formData.get('role') ?? 'vendedor') === 'admin'
      ? 'admin'
      : 'vendedor'

  if (!userId || !tenantId) return fail('Usuario no encontrado')
  if (!email) return fail('El email es obligatorio')
  if (password && password.length < 8) {
    return fail('La contraseña debe tener al menos 8 caracteres')
  }

  const supabase = createAdminClient()

  const { error: authError } = await supabase.auth.admin.updateUserById(
    userId,
    {
      email,
      user_metadata: { full_name: fullName || null },
      ...(password ? { password } : {}),
    }
  )

  if (authError) {
    if (authError.message.includes('already been registered')) {
      return fail('Ya existe un usuario con ese email')
    }
    return fail('No se pudo actualizar el usuario')
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ full_name: fullName || null, role })
    .eq('user_id', userId)
    .eq('tenant_id', tenantId)

  if (profileError) return fail('No se pudo actualizar el perfil del usuario')

  revalidateTenantViews()
  return { ok: true, error: null }
}

export async function updateTenant(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireCrmAdmin()

  const id = String(formData.get('id') ?? '')
  const name = String(formData.get('name') ?? '').trim()
  const subscriptionValidUntil =
    String(formData.get('subscription_valid_until') ?? '').trim() || null

  if (!id || !name) return fail('El nombre es obligatorio')

  const supabase = createAdminClient()
  const { error } = await supabase
    .from('tenants')
    .update({ name, subscription_valid_until: subscriptionValidUntil })
    .eq('id', id)

  if (error) return fail('No se pudo actualizar el tenant')

  revalidateTenantViews()
  return { ok: true, error: null }
}

export async function toggleTenantStatus(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireCrmAdmin()

  const id = String(formData.get('id') ?? '')
  const activate = String(formData.get('activate') ?? '') === 'true'
  if (!id) return fail('Tenant no encontrado')

  // El estado se deriva de subscription_valid_until:
  // desactivar = vencer la suscripción ayer; activar = sin vencimiento.
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10)

  const supabase = createAdminClient()
  const { error } = await supabase
    .from('tenants')
    .update({ subscription_valid_until: activate ? null : yesterday })
    .eq('id', id)

  if (error) {
    return fail(
      activate
        ? 'No se pudo activar el tenant'
        : 'No se pudo desactivar el tenant'
    )
  }

  // Cascada: banear/desbanear en Auth a todos los usuarios del tenant
  const [{ data: tenant }, { data: profileRows }] = await Promise.all([
    supabase.from('tenants').select('owner_id').eq('id', id).single(),
    supabase.from('profiles').select('user_id').eq('tenant_id', id),
  ])

  const userIds = new Set<string>(
    (profileRows ?? []).map((profile) => profile.user_id)
  )
  if (tenant?.owner_id) userIds.add(tenant.owner_id)

  const allowedEmails = getAllowedEmails()
  const results = await Promise.all(
    [...userIds].map(async (userId) => {
      // Nunca bloquear a un administrador del CRM
      const { data: userData } = await supabase.auth.admin.getUserById(userId)
      const email = userData?.user?.email?.toLowerCase()
      if (email && allowedEmails.includes(email)) return true

      const { error: banError } = await supabase.auth.admin.updateUserById(
        userId,
        { ban_duration: activate ? 'none' : BAN_DURATION }
      )
      return !banError
    })
  )

  revalidateTenantViews()

  if (results.some((ok) => !ok)) {
    return fail(
      'El tenant cambió de estado, pero no se pudo actualizar el acceso de algunos usuarios'
    )
  }

  return { ok: true, error: null }
}

export async function createTenantUser(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireCrmAdmin()

  const tenantId = String(formData.get('tenant_id') ?? '')
  const fullName = String(formData.get('full_name') ?? '').trim()
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const role =
    String(formData.get('role') ?? 'vendedor') === 'admin'
      ? 'admin'
      : 'vendedor'

  if (!tenantId) return fail('Tenant no encontrado')
  if (!email || !password) return fail('Completa el email y la contraseña')
  if (password.length < 8) {
    return fail('La contraseña debe tener al menos 8 caracteres')
  }

  const supabase = createAdminClient()
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName || null },
  })

  if (error || !data.user) {
    if (error?.message.includes('already been registered')) {
      return fail('Ya existe un usuario con ese email')
    }
    return fail('No se pudo crear el usuario. Intenta nuevamente.')
  }

  const userId = data.user.id

  // El trigger de onboarding le crea un tenant propio al nuevo usuario:
  // se revierte porque este usuario pertenece a un tenant existente.
  const { data: autoTenant } = await supabase
    .from('tenants')
    .select('id')
    .eq('owner_id', userId)
    .maybeSingle()

  if (autoTenant) {
    await supabase.from('profiles').delete().eq('tenant_id', autoTenant.id)
    await supabase.from('tenants').delete().eq('id', autoTenant.id)
  }

  const { error: profileError } = await supabase.from('profiles').insert({
    user_id: userId,
    tenant_id: tenantId,
    role,
    full_name: fullName || null,
  })

  if (profileError) {
    return fail('El usuario se creó pero no se pudo asignar al tenant')
  }

  revalidateTenantViews()
  return { ok: true, error: null }
}

export async function sendTenantAlert(
  _prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  await requireCrmAdmin()

  const id = String(formData.get('id') ?? '')
  if (!id) return fail('Tenant no encontrado')

  const supabase = createAdminClient()
  const { data: tenant } = await supabase
    .from('tenants')
    .select('id, name, owner_id, subscription_valid_until')
    .eq('id', id)
    .single()

  if (!tenant) return fail('Tenant no encontrado')

  const { data: owner } = await supabase.auth.admin.getUserById(
    tenant.owner_id
  )
  const ownerEmail = owner?.user?.email
  if (!ownerEmail) return fail('El dueño del tenant no tiene email registrado')

  const { subject, html } = buildSubscriptionAlertEmail(tenant)
  const result = await sendEmail({ to: ownerEmail, subject, html })

  if (!result.ok) {
    return fail(result.error ?? 'No se pudo enviar la alerta')
  }

  return { ok: true, error: null }
}
