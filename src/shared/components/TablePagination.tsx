import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/ui/button'

interface TablePaginationProps {
  page: number
  totalPages: number
  total: number
  basePath: string
  searchParams?: Record<string, string>
}

function buildHref(
  basePath: string,
  searchParams: Record<string, string>,
  page: number
) {
  const params = new URLSearchParams(searchParams)
  params.set('page', String(page))
  return `${basePath}?${params.toString()}`
}

export function TablePagination({
  page,
  totalPages,
  total,
  basePath,
  searchParams = {},
}: TablePaginationProps) {
  return (
    <div className="flex items-center justify-between">
      <p className="text-sm text-muted-foreground">
        {total} {total === 1 ? 'registro' : 'registros'} · Página {page} de{' '}
        {totalPages}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          asChild={page > 1}
        >
          {page > 1 ? (
            <Link href={buildHref(basePath, searchParams, page - 1)}>
              <ChevronLeft /> Anterior
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1">
              <ChevronLeft className="size-4" /> Anterior
            </span>
          )}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          asChild={page < totalPages}
        >
          {page < totalPages ? (
            <Link href={buildHref(basePath, searchParams, page + 1)}>
              Siguiente <ChevronRight />
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1">
              Siguiente <ChevronRight className="size-4" />
            </span>
          )}
        </Button>
      </div>
    </div>
  )
}
