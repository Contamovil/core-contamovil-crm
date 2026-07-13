import type { ReactNode } from 'react'

interface PageHeaderProps {
  children: ReactNode
  className?: string
}

interface PageHeaderTitleProps {
  children: ReactNode
  className?: string
}

interface PageHeaderActionsProps {
  children: ReactNode
  className?: string
}

interface PageHeaderContentProps {
  children: ReactNode
  className?: string
}

function PageHeaderRoot({ children, className = '' }: PageHeaderProps) {
  return (
    <header
      className={`flex shrink-0 flex-col space-y-4 border-b border-border bg-background px-4 py-4 md:px-8 md:py-5 ${className}`}
    >
      {children}
    </header>
  )
}

function PageHeaderTitle({ children, className = '' }: PageHeaderTitleProps) {
  return (
    <h1
      className={`text-xl md:text-2xl font-bold text-foreground ${className}`}
    >
      {children}
    </h1>
  )
}

function PageHeaderActions({
  children,
  className = '',
}: PageHeaderActionsProps) {
  return (
    <div
      className={`flex flex-col space-y-2 sm:flex-row sm:space-y-0 sm:space-x-2 ${className}`}
    >
      {children}
    </div>
  )
}

function PageHeaderContent({
  children,
  className = '',
}: PageHeaderContentProps) {
  return (
    <div
      className={`flex flex-col space-y-2 md:flex-row md:justify-between md:items-end md:space-y-0 ${className}`}
    >
      {children}
    </div>
  )
}

export const PageHeader = Object.assign(PageHeaderRoot, {
  Title: PageHeaderTitle,
  Actions: PageHeaderActions,
  Content: PageHeaderContent,
})
