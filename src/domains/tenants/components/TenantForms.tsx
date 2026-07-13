'use client'

import { useActionState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import {
  createTenant,
  createTenantUser,
  updateTenant,
  updateTenantUser,
} from '@/domains/tenants/actions'
import type { Tenant, TenantUser } from '@/domains/tenants/types'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { NativeSelect } from '@/shared/ui/native-select'
import { initialActionState } from '@/shared/types/action'

interface FormProps {
  onSuccess: () => void
}

function FormError({ error }: { error: string | null }) {
  if (!error) return null
  return (
    <p className="text-[12px] font-medium text-destructive" role="alert">
      {error}
    </p>
  )
}

function SubmitButton({ pending, label }: { pending: boolean; label: string }) {
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="animate-spin" />}
      {label}
    </Button>
  )
}

export function CreateTenantForm({ onSuccess }: FormProps) {
  const [state, formAction, pending] = useActionState(
    createTenant,
    initialActionState
  )

  useEffect(() => {
    if (state.ok) onSuccess()
  }, [state, onSuccess])

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tenant-name">Nombre de la tienda</Label>
        <Input id="tenant-name" name="name" placeholder="Mi Tienda" required />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="owner-email">Email del dueño</Label>
        <Input
          id="owner-email"
          name="owner_email"
          type="email"
          placeholder="dueno@tienda.com"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="owner-password">Contraseña inicial</Label>
        <Input
          id="owner-password"
          name="owner_password"
          type="password"
          placeholder="Mínimo 8 caracteres"
          minLength={8}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tenant-subscription">
          Suscripción válida hasta (opcional)
        </Label>
        <Input
          id="tenant-subscription"
          name="subscription_valid_until"
          type="date"
        />
      </div>

      <FormError error={state.error} />

      <div className="flex justify-end">
        <SubmitButton pending={pending} label="Crear tenant" />
      </div>
    </form>
  )
}

export function CreateTenantUserForm({
  tenantId,
  onSuccess,
}: FormProps & { tenantId: string }) {
  const [state, formAction, pending] = useActionState(
    createTenantUser,
    initialActionState
  )

  useEffect(() => {
    if (state.ok) onSuccess()
  }, [state, onSuccess])

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="tenant_id" value={tenantId} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tenant-user-name">Nombre completo</Label>
        <Input
          id="tenant-user-name"
          name="full_name"
          placeholder="Nombre del usuario"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="tenant-user-email">Email</Label>
        <Input
          id="tenant-user-email"
          name="email"
          type="email"
          placeholder="usuario@tienda.com"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tenant-user-password">Contraseña inicial</Label>
          <Input
            id="tenant-user-password"
            name="password"
            type="password"
            placeholder="Mínimo 8 caracteres"
            minLength={8}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tenant-user-role">Rol</Label>
          <NativeSelect id="tenant-user-role" name="role" defaultValue="vendedor">
            <option value="vendedor">Vendedor</option>
            <option value="admin">Admin</option>
          </NativeSelect>
        </div>
      </div>

      <FormError error={state.error} />

      <div className="flex justify-end">
        <SubmitButton pending={pending} label="Crear usuario" />
      </div>
    </form>
  )
}

export function EditTenantUserForm({
  tenantId,
  user,
  onSuccess,
}: FormProps & { tenantId: string; user: TenantUser }) {
  const [state, formAction, pending] = useActionState(
    updateTenantUser,
    initialActionState
  )

  useEffect(() => {
    if (state.ok) onSuccess()
  }, [state, onSuccess])

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="user_id" value={user.user_id} />
      <input type="hidden" name="tenant_id" value={tenantId} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-user-name">Nombre completo</Label>
        <Input
          id="edit-user-name"
          name="full_name"
          defaultValue={user.full_name ?? ''}
          placeholder="Nombre del usuario"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-user-email">Email</Label>
        <Input
          id="edit-user-email"
          name="email"
          type="email"
          defaultValue={user.email ?? ''}
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="edit-user-password">Nueva contraseña</Label>
          <Input
            id="edit-user-password"
            name="password"
            type="password"
            placeholder="Dejar vacío para no cambiar"
            minLength={8}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="edit-user-role">Rol</Label>
          <NativeSelect
            id="edit-user-role"
            name="role"
            defaultValue={user.role}
          >
            <option value="vendedor">Vendedor</option>
            <option value="admin">Admin</option>
          </NativeSelect>
        </div>
      </div>

      <FormError error={state.error} />

      <div className="flex justify-end">
        <SubmitButton pending={pending} label="Guardar cambios" />
      </div>
    </form>
  )
}

export function EditTenantForm({
  tenant,
  onSuccess,
}: FormProps & { tenant: Tenant }) {
  const [state, formAction, pending] = useActionState(
    updateTenant,
    initialActionState
  )

  useEffect(() => {
    if (state.ok) onSuccess()
  }, [state, onSuccess])

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={tenant.id} />

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-tenant-name">Nombre de la tienda</Label>
        <Input
          id="edit-tenant-name"
          name="name"
          defaultValue={tenant.name}
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="edit-tenant-subscription">
          Suscripción válida hasta
        </Label>
        <Input
          id="edit-tenant-subscription"
          name="subscription_valid_until"
          type="date"
          defaultValue={tenant.subscription_valid_until ?? ''}
        />
        <p className="text-[11px] text-muted-foreground">
          Vacío = sin vencimiento (tenant siempre activo)
        </p>
      </div>

      <FormError error={state.error} />

      <div className="flex justify-end">
        <SubmitButton pending={pending} label="Guardar cambios" />
      </div>
    </form>
  )
}
