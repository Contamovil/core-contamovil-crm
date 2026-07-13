import type { ReactNode } from 'react'

interface PageFooterProps {
  children: ReactNode
  className?: string
}

/** Footer fijo de la vista: pegado al borde inferior, para paginación y resúmenes. */
export function PageFooter({ children, className = '' }: PageFooterProps) {
  return (
    <footer
      className={`shrink-0 border-t border-border bg-background px-4 py-3 md:px-8 ${className}`}
    >
      {children}
    </footer>
  )
}
