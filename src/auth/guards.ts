import 'server-only'

import { redirect } from 'next/navigation'
import { createClient } from '@/shared/lib/supabase/server'

export function getAllowedEmails(): string[] {
  return (process.env.CRM_ALLOWED_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean)
}

export function isEmailAllowed(email: string | null | undefined): boolean {
  if (!email) return false
  return getAllowedEmails().includes(email.toLowerCase())
}

/**
 * Garantiza sesión válida Y email en la allowlist del CRM.
 * Usar en layouts protegidos y en cada Server Action que toque datos.
 */
export async function requireCrmAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  if (!isEmailAllowed(user.email)) {
    redirect('/unauthorized')
  }

  return user
}
