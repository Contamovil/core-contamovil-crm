import type { Metadata } from 'next'
import { Building2, Search } from 'lucide-react'
import { CreateTenantDialog } from '@/domains/tenants/components/CreateTenantDialog'
import { TenantsTable } from '@/domains/tenants/components/TenantsTable'
import { getTenants } from '@/domains/tenants/queries'
import { EmptyState } from '@/shared/components/EmptyState'
import { PageFooter } from '@/shared/components/PageFooter'
import { PageHeader } from '@/shared/components/PageHeader'
import { TablePagination } from '@/shared/components/TablePagination'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { Input } from '@/shared/ui/input'

export const metadata: Metadata = {
  title: 'Tenants — Contamóvil CRM',
}

interface TenantsPageProps {
  searchParams: Promise<{ q?: string; page?: string }>
}

export default async function TenantsPage({ searchParams }: TenantsPageProps) {
  const params = await searchParams
  const q = params.q?.trim() ?? ''
  const page = Math.max(1, Number(params.page) || 1)

  const { tenants, total, totalPages } = await getTenants({ search: q, page })

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader>
        <PageHeader.Content>
          <PageHeader.Title>Tenants</PageHeader.Title>
          <PageHeader.Actions>
            <CreateTenantDialog />
          </PageHeader.Actions>
        </PageHeader.Content>
        <form method="get" className="flex max-w-md gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              name="q"
              defaultValue={q}
              placeholder="Buscar por nombre de tienda..."
              aria-label="Buscar tenants"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">
            Buscar
          </Button>
        </form>
      </PageHeader>

      <div className="min-h-0 flex-1 overflow-hidden p-4 md:p-6">
        <Card className="flex h-full flex-col overflow-hidden">
          {tenants.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <EmptyState
                icon={Building2}
                title={q ? 'Sin resultados' : 'Aún no hay tenants'}
                description={
                  q
                    ? `No se encontraron tenants para "${q}"`
                    : 'Crea el primer tenant con el botón "Nuevo tenant"'
                }
              />
            </div>
          ) : (
            <div className="min-h-0 flex-1">
              <TenantsTable tenants={tenants} />
            </div>
          )}
        </Card>
      </div>

      <PageFooter>
        <TablePagination
          page={page}
          totalPages={totalPages}
          total={total}
          basePath="/tenants"
          searchParams={q ? { q } : {}}
        />
      </PageFooter>
    </div>
  )
}
