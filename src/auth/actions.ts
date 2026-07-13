'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { isEmailAllowed } from '@/auth/guards'
import { createClient } from '@/shared/lib/supabase/server'

export interface AuthActionState {
  error: string | null
}

const ERROR_MESSAGES: Record<string, string> = {
  'Invalid login credentials': 'Email o contraseña incorrectos',
  'Email not confirmed': 'Por favor confirma tu email',
  'User not found': 'Usuario no encontrado',
  'Email rate limit exceeded': 'Demasiados intentos, intenta más tarde',
}

export async function signIn(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')

  if (!email || !password) {
    return { error: 'Ingresa tu email y contraseña' }
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    return {
      error:
        ERROR_MESSAGES[error.message] ??
        'Error al iniciar sesión. Intenta nuevamente.',
    }
  }

  if (!isEmailAllowed(email)) {
    await supabase.auth.signOut()
    return { error: 'Tu cuenta no tiene acceso al CRM' }
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signOut(): Promise<void> {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/', 'layout')
  redirect('/login')
}
