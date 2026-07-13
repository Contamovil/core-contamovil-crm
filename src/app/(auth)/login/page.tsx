import type { Metadata } from 'next'
import { LoginForm } from '@/auth/components/LoginForm'
import { Card, CardContent, CardHeader } from '@/shared/ui/card'

export const metadata: Metadata = {
  title: 'Iniciar sesión — Contamóvil CRM',
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-[400px]">
        <div className="mb-6 text-center">
          <p className="text-3xl font-bold text-primary">contamóvil</p>
          <p className="text-sm text-muted-foreground mt-1">
            CRM · Gestión de tenants y clientes
          </p>
        </div>

        <Card>
          <CardHeader>
            <p className="text-xl font-semibold">Bienvenido</p>
            <p className="text-sm text-muted-foreground">
              Ingresa con tu cuenta para continuar
            </p>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
