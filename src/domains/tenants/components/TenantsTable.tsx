'use client'

import {
  Fragment,
  useActionState,
  useCallback,
  useEffect,
  useState,
} from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import {
  ChevronDown,
  ChevronRight,
  Loader2,
  Mail,
  Pencil,
  Power,
  UserPlus,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { sendTenantAlert, toggleTenantStatus } from '@/domains/tenants/actions'
import {
  getTenantStatus,
  type Tenant,
  type TenantUser,
} from '@/domains/tenants/types'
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
import { initialActionState, type ActionState } from '@/shared/types/action'
import {
  CreateTenantUserForm,
  EditTenantForm,
  EditTenantUserForm,
} from './TenantForms'

function formatDate(value: string | null) {
  if (!value) return '—'
  return format(new Date(value), 'd MMM yyyy', { locale: es })
}

function TenantStatusBadge({ tenant }: { tenant: Tenant }) {
  const status = getTenantStatus(tenant)
  return status === 'active' ? (
    <Badge variant="success">Activo</Badge>
  ) : (
    <Badge variant="destructive">Vencido</Badge>
  )
}

interface ConfirmFormProps {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>
  fields: Record<string, string>
  submitLabel: string
  destructive?: boolean
  onSuccess: () => void
}

function ConfirmForm({
  action,
  fields,
  submitLabel,
  destructive = false,
  onSuccess,
}: ConfirmFormProps) {
  const [state, formAction, pending] = useActionState(
    action,
    initialActionState
  )

  useEffect(() => {
    if (state.ok) onSuccess()
  }, [state, onSuccess])

  return (
    <form action={formAction} className="contents">
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      {state.error && (
        <p className="text-[12px] font-medium text-destructive" role="alert">
          {state.error}
        </p>
      )}
      <DialogFooter>
        <Button
          type="submit"
          variant={destructive ? 'destructive' : 'default'}
          disabled={pending}
        >
          {pending && <Loader2 className="animate-spin" />}
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}

function getUserInitials(user: TenantUser): string {
  const source = (user.full_name ?? user.email ?? '').trim()
  if (!source) return '?'
  const parts = source.split(/\s+/)
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
}

function TenantUserRow({
  user,
  onEdit,
}: {
  user: TenantUser
  onEdit: () => void
}) {
  return (
    <li className="group flex items-center justify-between gap-4 px-4 py-2.5 transition-colors duration-150 hover:bg-accent">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
          {getUserInitials(user)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[13px] font-medium text-foreground">
            {user.full_name ?? user.email ?? user.user_id}
          </p>
          {user.email && (
            <p className="truncate text-sm text-muted-foreground">
              {user.email}
            </p>
          )}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        {user.is_owner && <Badge variant="outline">Dueño</Badge>}
        <Badge variant="secondary">
          {user.role === 'admin' ? 'Admin' : 'Vendedor'}
        </Badge>
        {user.banned ? (
          <Badge variant="destructive">Desactivado</Badge>
        ) : (
          <Badge variant="success">Activo</Badge>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-muted-foreground hover:text-primary"
          aria-label={`Editar ${user.full_name ?? user.email ?? 'usuario'}`}
          title="Editar usuario"
          onClick={onEdit}
        >
          <Pencil />
        </Button>
      </div>
    </li>
  )
}

function TenantUsersPanel({
  tenant,
  onAddUser,
  onEditUser,
}: {
  tenant: Tenant
  onAddUser: () => void
  onEditUser: (user: TenantUser) => void
}) {
  const hasUsers = tenant.users.length > 0

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Users className="size-3.5 text-primary" />
          Usuarios del tenant
          <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-primary/10 px-1 text-[10px] font-semibold text-primary">
            {tenant.users.length}
          </span>
        </p>
        {hasUsers && (
          <Button variant="outline" size="sm" onClick={onAddUser}>
            <UserPlus /> Agregar usuario
          </Button>
        )}
      </div>

      {hasUsers ? (
        <div className="overflow-hidden rounded-[12px] border border-border bg-card shadow-card">
          <ul className="max-h-[176px] divide-y divide-border overflow-y-auto">
            {tenant.users.map((user) => (
              <TenantUserRow
                key={user.user_id}
                user={user}
                onEdit={() => onEditUser(user)}
              />
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2.5 rounded-[12px] border border-dashed border-[rgba(91,78,218,0.35)] bg-card/60 px-4 py-6 text-center">
          <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
            <UserPlus className="size-4" />
          </span>
          <p className="text-sm text-muted-foreground">
            Este tenant aún no tiene usuarios
          </p>
          <Button variant="outline" size="sm" onClick={onAddUser}>
            <UserPlus /> Agregar usuario
          </Button>
        </div>
      )}
    </div>
  )
}

interface EditingUser {
  tenantId: string
  user: TenantUser
}

export function TenantsTable({ tenants }: { tenants: Tenant[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [editing, setEditing] = useState<Tenant | null>(null)
  const [toggling, setToggling] = useState<Tenant | null>(null)
  const [alerting, setAlerting] = useState<Tenant | null>(null)
  const [addingUserFor, setAddingUserFor] = useState<Tenant | null>(null)
  const [editingUser, setEditingUser] = useState<EditingUser | null>(null)

  const handleEditSuccess = useCallback(() => {
    setEditing(null)
    toast.success('Tenant actualizado')
  }, [])

  const handleToggleSuccess = useCallback(() => {
    setToggling(null)
    toast.success('Estado del tenant y de sus usuarios actualizado')
  }, [])

  const handleAlertSuccess = useCallback(() => {
    setAlerting(null)
    toast.success('Alerta enviada al correo del dueño')
  }, [])

  const handleAddUserSuccess = useCallback(() => {
    setAddingUserFor(null)
    toast.success('Usuario creado y asignado al tenant')
  }, [])

  const handleEditUserSuccess = useCallback(() => {
    setEditingUser(null)
    toast.success('Usuario actualizado')
  }, [])

  const togglingIsActive = toggling
    ? getTenantStatus(toggling) === 'active'
    : false

  return (
    <>
      <Table
        containerClassName="h-full overflow-y-auto"
        className="border-separate border-spacing-0 [&_th:first-child]:pl-5 [&_td:first-child]:pl-5 [&_th:last-child]:pr-5 [&_td:last-child]:pr-5 [&_tbody_td]:border-b [&_tbody_td]:border-border [&_tbody_tr:last-child_td]:border-b-0"
      >
        <TableHeader className="[&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:border-b [&_th]:border-border [&_th]:bg-muted">
          <TableRow>
            <TableHead className="w-10" />
            <TableHead>Tienda</TableHead>
            <TableHead>Dueño</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Usuarios</TableHead>
            <TableHead>Suscripción hasta</TableHead>
            <TableHead>Creado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tenants.map((tenant) => {
            const isActive = getTenantStatus(tenant) === 'active'
            const isExpanded = expandedId === tenant.id
            return (
              <Fragment key={tenant.id}>
                <TableRow>
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Ver usuarios de ${tenant.name}`}
                      aria-expanded={isExpanded}
                      onClick={() =>
                        setExpandedId(isExpanded ? null : tenant.id)
                      }
                    >
                      {isExpanded ? <ChevronDown /> : <ChevronRight />}
                    </Button>
                  </TableCell>
                  <TableCell className="font-medium">{tenant.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {tenant.owner_email ?? '—'}
                  </TableCell>
                  <TableCell>
                    <TenantStatusBadge tenant={tenant} />
                  </TableCell>
                  <TableCell>{tenant.users.length}</TableCell>
                  <TableCell>
                    {formatDate(tenant.subscription_valid_until)}
                  </TableCell>
                  <TableCell>{formatDate(tenant.created_at)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Editar ${tenant.name}`}
                        title="Editar"
                        onClick={() => setEditing(tenant)}
                      >
                        <Pencil />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={
                          isActive
                            ? `Desactivar ${tenant.name}`
                            : `Activar ${tenant.name}`
                        }
                        title={isActive ? 'Desactivar' : 'Activar'}
                        className={
                          isActive
                            ? 'text-destructive hover:text-destructive'
                            : 'text-success hover:text-success'
                        }
                        onClick={() => setToggling(tenant)}
                      >
                        <Power />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Enviar alerta a ${tenant.name}`}
                        title="Enviar alerta al correo"
                        onClick={() => setAlerting(tenant)}
                      >
                        <Mail />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                {isExpanded && (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={8} className="bg-muted/50 px-6 py-4">
                      <TenantUsersPanel
                        tenant={tenant}
                        onAddUser={() => setAddingUserFor(tenant)}
                        onEditUser={(user) =>
                          setEditingUser({ tenantId: tenant.id, user })
                        }
                      />
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            )
          })}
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
                <DialogTitle>Editar tenant</DialogTitle>
                <DialogDescription>
                  Dueño: {editing.owner_email ?? 'sin email'}
                </DialogDescription>
              </DialogHeader>
              <EditTenantForm
                key={editing.id}
                tenant={editing}
                onSuccess={handleEditSuccess}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={toggling !== null}
        onOpenChange={(open) => !open && setToggling(null)}
      >
        <DialogContent>
          {toggling && (
            <>
              <DialogHeader>
                <DialogTitle>
                  {togglingIsActive ? 'Desactivar tenant' : 'Activar tenant'}
                </DialogTitle>
                <DialogDescription>
                  {togglingIsActive ? (
                    <>
                      La suscripción de <strong>{toggling.name}</strong> se
                      marcará como vencida y{' '}
                      <strong>
                        sus {toggling.users.length}{' '}
                        {toggling.users.length === 1 ? 'usuario' : 'usuarios'}{' '}
                        quedarán desactivados
                      </strong>{' '}
                      (no podrán iniciar sesión). Puedes reactivar todo cuando
                      quieras.
                    </>
                  ) : (
                    <>
                      <strong>{toggling.name}</strong> volverá a estado activo
                      sin fecha de vencimiento y{' '}
                      <strong>sus usuarios recuperarán el acceso</strong>.
                      Puedes fijar una fecha desde Editar.
                    </>
                  )}
                </DialogDescription>
              </DialogHeader>
              <ConfirmForm
                key={toggling.id}
                action={toggleTenantStatus}
                fields={{
                  id: toggling.id,
                  activate: togglingIsActive ? 'false' : 'true',
                }}
                submitLabel={togglingIsActive ? 'Desactivar todo' : 'Activar todo'}
                destructive={togglingIsActive}
                onSuccess={handleToggleSuccess}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={alerting !== null}
        onOpenChange={(open) => !open && setAlerting(null)}
      >
        <DialogContent>
          {alerting && (
            <>
              <DialogHeader>
                <DialogTitle>Enviar alerta al correo</DialogTitle>
                <DialogDescription>
                  Se enviará un correo a{' '}
                  <strong>{alerting.owner_email ?? 'sin email'}</strong>{' '}
                  notificando el estado de la suscripción de{' '}
                  <strong>{alerting.name}</strong>
                  {alerting.subscription_valid_until
                    ? ` (${
                        getTenantStatus(alerting) === 'expired'
                          ? 'vencida el'
                          : 'vence el'
                      } ${formatDate(alerting.subscription_valid_until)})`
                    : ''}
                  .
                </DialogDescription>
              </DialogHeader>
              <ConfirmForm
                key={alerting.id}
                action={sendTenantAlert}
                fields={{ id: alerting.id }}
                submitLabel="Enviar alerta"
                onSuccess={handleAlertSuccess}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={addingUserFor !== null}
        onOpenChange={(open) => !open && setAddingUserFor(null)}
      >
        <DialogContent>
          {addingUserFor && (
            <>
              <DialogHeader>
                <DialogTitle>Agregar usuario</DialogTitle>
                <DialogDescription>
                  El usuario se creará con acceso a{' '}
                  <strong>{addingUserFor.name}</strong>.
                </DialogDescription>
              </DialogHeader>
              <CreateTenantUserForm
                key={addingUserFor.id}
                tenantId={addingUserFor.id}
                onSuccess={handleAddUserSuccess}
              />
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={editingUser !== null}
        onOpenChange={(open) => !open && setEditingUser(null)}
      >
        <DialogContent>
          {editingUser && (
            <>
              <DialogHeader>
                <DialogTitle>Editar usuario</DialogTitle>
                <DialogDescription>
                  {editingUser.user.email ?? 'Usuario del tenant'}
                  {editingUser.user.is_owner && ' · Dueño del tenant'}
                </DialogDescription>
              </DialogHeader>
              <EditTenantUserForm
                key={editingUser.user.user_id}
                tenantId={editingUser.tenantId}
                user={editingUser.user}
                onSuccess={handleEditUserSuccess}
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
