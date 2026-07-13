import 'server-only'

import { getTenantStatus, type Tenant } from './types'

function formatDateEs(value: string): string {
  return new Date(`${value}T00:00:00`).toLocaleDateString('es-PE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function buildSubscriptionAlertEmail(
  tenant: Pick<Tenant, 'name' | 'subscription_valid_until'>
): { subject: string; html: string } {
  const status = getTenantStatus(tenant)
  const date = tenant.subscription_valid_until
    ? formatDateEs(tenant.subscription_valid_until)
    : null

  const statusLine =
    status === 'expired'
      ? `Tu suscripción venció el <strong>${date}</strong>.`
      : date
        ? `Tu suscripción vence el <strong>${date}</strong>.`
        : 'Te recordamos mantener tu suscripción al día.'

  const subject =
    status === 'expired'
      ? `Contamóvil — Tu suscripción de "${tenant.name}" ha vencido`
      : `Contamóvil — Alerta de suscripción de "${tenant.name}"`

  const html = `
<div style="font-family: Inter, system-ui, sans-serif; background: #F5F4FF; padding: 32px 16px;">
  <div style="max-width: 480px; margin: 0 auto; background: #FFFFFF; border-radius: 16px; padding: 32px; border: 1px solid rgba(91,78,218,0.15);">
    <p style="font-size: 22px; font-weight: 700; color: #5B4EDA; margin: 0 0 16px;">contamóvil</p>
    <p style="font-size: 15px; color: #1A1830; margin: 0 0 8px;">Hola,</p>
    <p style="font-size: 14px; color: #1A1830; line-height: 1.6; margin: 0 0 16px;">
      ${statusLine}
    </p>
    <p style="font-size: 14px; color: #1A1830; line-height: 1.6; margin: 0 0 24px;">
      Para seguir usando Contamóvil en <strong>${tenant.name}</strong> sin interrupciones,
      renueva tu suscripción o contáctanos si tienes alguna duda.
    </p>
    <p style="font-size: 12px; color: #6B63A8; margin: 0;">
      Este es un aviso automático del equipo de Contamóvil.
    </p>
  </div>
</div>`.trim()

  return { subject, html }
}
