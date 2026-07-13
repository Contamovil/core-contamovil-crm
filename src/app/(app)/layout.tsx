import { requireCrmAdmin } from '@/auth/guards'
import { AppShell } from '@/shared/layouts/AppShell'

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const user = await requireCrmAdmin()

  return <AppShell userEmail={user.email ?? ''}>{children}</AppShell>
}
