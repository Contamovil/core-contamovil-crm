'use client'

import { useActionState, useCallback, useEffect, useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Loader2, Pencil, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { deleteClient } from '@/domains/clients/actions'
import type { Client } from '@/domains/clients/types'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table'
import { initialActionState } from '@/shared/types/action'
import { EditClientForm } from './ClientForms'
import type { TenantOption } from './types'

function formatDate(value: string | null) {
  if (!value) return '—'
  return format(new Date(value), 'd MMM yyyy', { locale: es })
}

function ClientStatusBadge({ status }: { status: Client['status'] }) {
  return status === 'active' ? (
    <Badge variant="success">Activo</Badge>
  ) : (
    <Badge variant="secondary">Inactivo</Badge>
  )
}

function DeleteClientForm({
  client,
  onSuccess,
}: {
  client: Client
  onSuccess: () => void
}) {
  const [state, formAction, pending] = useActionState(
    deleteClient,
    initialActionState
  )

  useEffect(() => {
    if (state.ok) onSuccess()
  }, [state, onSuccess])

  return (
    <form action={formAction} className="contents">
      <input type="hidden" name="id" value={client.id} />
      {state.error && (
        <p className="text-[12px] font-medium text-destructive" role="alert">
          {state.error}
        </p>
      )}
      <DialogFooter>
        <Button type="submit" variant="destructive" disabled={pending}>
          {pending && <Loader2 className="animate-spin" />}
          Eliminar cliente
        </Button>
      </DialogFooter>
    </form>
  )
}

export function ClientsTable({
  clients,
  tenants,
}: {
  clients: Client[]
  tenants: TenantOption[]
}) {
  const [editing, setEditing] = useState<Client | null>(null)
  const [deleting, setDeleting] = useState<Client | null>(null)

  const handleEditSuccess = useCallback(() => {
    setEditing(null)
    toast.success('Cliente actualizado')
  }, [])

  const handleDeleteSuccess = useCallback(() => {
    setDeleting(null)
    toast.success('Cliente eliminado')
  }, [])

  return (
    <>
      <Table
        containerClassName="h-full overflow-y-auto"
        className="border-separate border-spacing-0 [&_tbody_td]:border-b [&_tbody_td]:border-border [&_tbody_tr:last-child_td]:border-b-0"
      >
        <TableHeader className="[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:border-y [&_th]:border-border [&_th]:bg-muted">
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Teléfono</TableHead>
            <TableHead>Documento</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Tenant</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Creado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {clients.map((client) => (
            <TableRow key={client.id}>
              <TableCell className="font-medium">
                {client.name ?? '—'}
              </TableCell>
              <TableCell>{client.phone}</TableCell>
              <TableCell>{client.document ?? '—'}</TableCell>
              <TableCell className="text-muted-foreground">
                {client.email ?? '—'}
              </TableCell>
              <TableCell>{client.tenant?.name ?? '—'}</TableCell>
              <TableCell>
                <ClientStatusBadge status={client.status} />
              </TableCell>
              <TableCell>{formatDate(client.created_at)}</TableCell>
              <TableCell className="text-right">
                <div className="flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Editar ${client.name ?? 'cliente'}`}
                    onClick={() => setEditing(client)}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Eliminar ${client.name ?? 'cliente'}`}
                    className="text-destructive hover:text-destructive"
                    onClick={() => setDeleting(client)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent>
          {editing && (
            <>
              <DialogHeader>
                <DialogTitle>Editar cliente</DialogTitle>
                <DialogDescription>
                  Actualiza los datos del cliente.
                </DialogDescription>
              </DialogHeader>
              <EditClientForm
                key={editing.id}
                client={editing}
                tenants={tenants}
                onSuccess={handleEditSuccess}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <DialogContent>
          {deleting && (
            <>
              <DialogHeader>
                <DialogTitle>Eliminar cliente</DialogTitle>
                <DialogDescription>
                  Se ocultará <strong>{deleting.name ?? deleting.phone}</strong>{' '}
                  del CRM (borrado lógico: sus ventas históricas se conservan).
                </DialogDescription>
              </DialogHeader>
              <DeleteClientForm
                key={deleting.id}
                client={deleting}
                onSuccess={handleDeleteSuccess}
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
