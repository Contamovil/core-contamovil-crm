import 'server-only'

interface SendEmailParams {
  to: string
  subject: string
  html: string
}

interface SendEmailResult {
  ok: boolean
  error?: string
}

/**
 * Envío de correos transaccionales vía Brevo.
 * Requiere BREVO_API_KEY y ALERT_FROM_EMAIL (remitente verificado en Brevo).
 */
export async function sendEmail({
  to,
  subject,
  html,
}: SendEmailParams): Promise<SendEmailResult> {
  const apiKey = process.env.BREVO_API_KEY
  const fromEmail = process.env.ALERT_FROM_EMAIL

  if (!apiKey || !fromEmail) {
    return {
      ok: false,
      error: 'Configura BREVO_API_KEY y ALERT_FROM_EMAIL en el entorno',
    }
  }

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': apiKey,
      'content-type': 'application/json',
      accept: 'application/json',
    },
    body: JSON.stringify({
      sender: {
        email: fromEmail,
        name: process.env.ALERT_FROM_NAME ?? 'Contamóvil',
      },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    }),
  })

  if (!response.ok) {
    return { ok: false, error: 'El proveedor de correo rechazó el envío' }
  }

  return { ok: true }
}
