import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { UserPlus } from 'lucide-react'
import type { RecentClient } from '@/domains/dashboard/queries'
import { EmptyState } from '@/shared/components/EmptyState'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card'

function formatDate(value: string | null) {
  if (!value) return ''
  return format(new Date(value), "d MMM yyyy, HH:mm 'h'", { locale: es })
}

export function RecentClientsCard({ clients }: { clients: RecentClient[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Clientes recientes</CardTitle>
      </CardHeader>
      <CardContent>
        {clients.length === 0 ? (
          <EmptyState
            icon={UserPlus}
            title="Sin clientes todavía"
            description="Los últimos clientes registrados aparecerán aquí"
          />
        ) : (
          <ul className="divide-y divide-border">
            {clients.map((client) => (
              <li
                key={client.id}
                className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-medium text-foreground">
                    {client.name ?? client.phone}
                  </p>
                  <p className="truncate text-sm text-muted-foreground">
                    {client.tenant?.name ?? 'Sin tenant'} · {client.phone}
                  </p>
                </div>
                <p className="shrink-0 text-[11px] text-muted-foreground">
                  {formatDate(client.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
