import type { Metadata } from 'next'
import { Search, Users } from 'lucide-react'
import { ClientsTable } from '@/domains/clients/components/ClientsTable'
import { CreateClientDialog } from '@/domains/clients/components/CreateClientDialog'
import { getClients } from '@/domains/clients/queries'
import { getTenantOptions } from '@/domains/tenants/queries'
import { EmptyState } from '@/shared/components/EmptyState'
import { PageFooter } from '@/shared/components/PageFooter'
import { PageHeader } from '@/shared/components/PageHeader'
import { TablePagination } from '@/shared/components/TablePagination'
import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'
import { Input } from '@/shared/ui/input'
import { NativeSelect } from '@/shared/ui/native-select'

export const metadata: Metadata = {
  title: 'Clientes — Contamóvil CRM',
}

interface ClientsPageProps {
  searchParams: Promise<{ q?: string; tenant?: string; page?: string }>
}

export default async function ClientsPage({ searchParams }: ClientsPageProps) {
  const params = await searchParams
  const q = params.q?.trim() ?? ''
  const tenantId = params.tenant?.trim() ?? ''
  const page = Math.max(1, Number(params.page) || 1)

  const [{ clients, total, totalPages }, tenants] = await Promise.all([
    getClients({ search: q, tenantId, page }),
    getTenantOptions(),
  ])

  const activeFilters: Record<string, string> = {}
  if (q) activeFilters.q = q
  if (tenantId) activeFilters.tenant = tenantId

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader>
        <PageHeader.Content>
          <PageHeader.Title>Clientes</PageHeader.Title>
          <PageHeader.Actions>
            <CreateClientDialog tenants={tenants} />
          </PageHeader.Actions>
        </PageHeader.Content>
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-hidden p-4 md:p-6">
        <Card className="flex h-full flex-col overflow-hidden">
          <CardContent className="flex min-h-0 flex-1 flex-col pt-5">
            <form
              method="get"
              className="mb-4 flex max-w-2xl shrink-0 flex-col gap-2 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  name="q"
                  defaultValue={q}
                  placeholder="Buscar por nombre, teléfono o documento..."
                  aria-label="Buscar clientes"
                  className="pl-9"
                />
              </div>
              <NativeSelect
                name="tenant"
                defaultValue={tenantId}
                aria-label="Filtrar por tenant"
                className="sm:w-[200px]"
              >
                <option value="">Todos los tenants</option>
                {tenants.map((tenant) => (
                  <option key={tenant.id} value={tenant.id}>
                    {tenant.name}
                  </option>
                ))}
              </NativeSelect>
              <Button type="submit" variant="outline">
                Buscar
              </Button>
            </form>

            <div className="min-h-0 flex-1">
              {clients.length === 0 ? (
                <div className="flex h-full items-center justify-center">
                  <EmptyState
                    icon={Users}
                    title={
                      q || tenantId ? 'Sin resultados' : 'Aún no hay clientes'
                    }
                    description={
                      q || tenantId
                        ? 'Prueba con otros filtros de búsqueda'
                        : 'Registra el primero con el botón "Nuevo cliente"'
                    }
                  />
                </div>
              ) : (
                <ClientsTable clients={clients} tenants={tenants} />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <PageFooter>
        <TablePagination
          page={page}
          totalPages={totalPages}
          total={total}
          basePath="/clients"
          searchParams={activeFilters}
        />
      </PageFooter>
    </div>
  )
}
