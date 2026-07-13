import type { ReactNode } from 'react'
import { SidebarNav } from '@/shared/components/navigation/SidebarNav'
import { SignOutButton } from '@/shared/components/navigation/SignOutButton'
import { ThemeToggle } from '@/shared/components/navigation/ThemeToggle'
import { Separator } from '@/shared/ui/separator'

interface AppShellProps {
  userEmail: string
  children: ReactNode
}

export function AppShell({ userEmail, children }: AppShellProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 border-r border-sidebar-border bg-sidebar">
        <div className="flex items-center justify-between px-5 py-5">
          <p className="text-xl font-bold text-primary">contamóvil</p>
          <ThemeToggle />
        </div>

        <div className="flex-1 px-3">
          <SidebarNav />
        </div>

        <div className="px-3 pb-4">
          <Separator className="mb-3" />
          <p className="truncate px-3 pb-2 text-[11px] text-muted-foreground">
            {userEmail}
          </p>
          <SignOutButton />
        </div>
      </aside>

      {/* Topbar móvil */}
      <div className="flex h-full min-w-0 flex-1 flex-col md:pl-60">
        <header className="flex shrink-0 items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-3 md:hidden">
          <p className="text-lg font-bold text-primary">contamóvil</p>
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <SignOutButton />
          </div>
        </header>

        {/* Columna de la vista: header y footer pegados a los extremos,
            el contenido scrollea en el medio */}
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  )
}
