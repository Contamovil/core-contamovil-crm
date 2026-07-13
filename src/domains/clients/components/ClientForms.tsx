'use client'

import { useActionState, useEffect } from 'react'
import { Loader2 } from 'lucide-react'
import { createClient, updateClient } from '@/domains/clients/actions'
import type { Client } from '@/domains/clients/types'
import type { TenantOption } from '@/domains/clients/components/types'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { NativeSelect } from '@/shared/ui/native-select'
import { initialActionState } from '@/shared/types/action'

interface BaseProps {
  tenants: TenantOption[]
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

function ClientFields({
  tenants,
  client,
}: {
  tenants: TenantOption[]
  client?: Client
}) {
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="client-tenant">Tenant</Label>
        <NativeSelect
          id="client-tenant"
          name="tenant_id"
          defaultValue={client?.tenant_id ?? ''}
          required
        >
          <option value="" disabled>
            Selecciona un tenant
          </option>
          {tenants.map((tenant) => (
            <option key={tenant.id} value={tenant.id}>
              {tenant.name}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="client-name">Nombre</Label>
        <Input
          id="client-name"
          name="name"
          defaultValue={client?.name ?? ''}
          placeholder="Nombre del cliente"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="client-phone">Teléfono</Label>
          <Input
            id="client-phone"
            name="phone"
            defaultValue={client?.phone ?? ''}
            placeholder="999 999 999"
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="client-document">Documento / RUC</Label>
          <Input
            id="client-document"
            name="document"
            defaultValue={client?.document ?? ''}
            placeholder="DNI o RUC"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="client-email">Email</Label>
          <Input
            id="client-email"
            name="email"
            type="email"
            defaultValue={client?.email ?? ''}
            placeholder="cliente@correo.com"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="client-status">Estado</Label>
          <NativeSelect
            id="client-status"
            name="status"
            defaultValue={client?.status ?? 'active'}
          >
            <option value="active">Activo</option>
            <option value="inactive">Inactivo</option>
          </NativeSelect>
        </div>
      </div>
    </>
  )
}

export function CreateClientForm({ tenants, onSuccess }: BaseProps) {
  const [state, formAction, pending] = useActionState(
    createClient,
    initialActionState
  )

  useEffect(() => {
    if (state.ok) onSuccess()
  }, [state, onSuccess])

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <ClientFields tenants={tenants} />
      <FormError error={state.error} />
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Crear cliente
        </Button>
      </div>
    </form>
  )
}

export function EditClientForm({
  client,
  tenants,
  onSuccess,
}: BaseProps & { client: Client }) {
  const [state, formAction, pending] = useActionState(
    updateClient,
    initialActionState
  )

  useEffect(() => {
    if (state.ok) onSuccess()
  }, [state, onSuccess])

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={client.id} />
      <ClientFields tenants={tenants} client={client} />
      <FormError error={state.error} />
      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Guardar cambios
        </Button>
      </div>
    </form>
  )
}
