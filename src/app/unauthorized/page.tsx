import type { Metadata } from 'next'
import { signOut } from '@/auth/actions'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardHeader } from '@/shared/ui/card'

export const metadata: Metadata = {
  title: 'Acceso no autorizado — Contamóvil CRM',
}

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-[400px]">
        <CardHeader>
          <p className="text-xl font-semibold">Acceso no autorizado</p>
          <p className="text-sm text-muted-foreground">
            Tu cuenta no tiene permisos para usar el CRM. Contacta al
            administrador de la plataforma.
          </p>
        </CardHeader>
        <CardContent>
          <form action={signOut}>
            <Button type="submit" variant="outline" className="w-full">
              Cerrar sesión
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
