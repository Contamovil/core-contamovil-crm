import type { LucideIcon } from 'lucide-react'
import { Card } from '@/shared/ui/card'

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number | string
  hint?: string
}

export function StatCard({ icon: Icon, label, value, hint }: StatCardProps) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-4xl font-semibold tracking-tight text-foreground">
            {value}
          </p>
          {hint && (
            <p className="mt-1.5 text-[11px] text-muted-foreground">{hint}</p>
          )}
        </div>
        <div className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
          <Icon className="size-4" />
        </div>
      </div>
    </Card>
  )
}
