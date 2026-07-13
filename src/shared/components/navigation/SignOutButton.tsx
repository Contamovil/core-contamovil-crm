import { LogOut } from 'lucide-react'
import { signOut } from '@/auth/actions'
import { Button } from '@/shared/ui/button'

export function SignOutButton() {
  return (
    <form action={signOut}>
      <Button
        type="submit"
        variant="ghost"
        className="w-full justify-start gap-3 px-3 text-muted-foreground"
      >
        <LogOut className="size-4" />
        Cerrar sesión
      </Button>
    </form>
  )
}
