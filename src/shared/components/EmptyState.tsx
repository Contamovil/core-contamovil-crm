import type { LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
}

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
      <div className="flex size-11 items-center justify-center rounded-[10px] bg-primary/10 text-primary">
        <Icon className="size-5" />
      </div>
      <p className="text-lg font-semibold text-foreground">{title}</p>
      {description && (
        <p className="max-w-[320px] text-sm text-muted-foreground">
          {description}
        </p>
      )}
    </div>
  )
}
