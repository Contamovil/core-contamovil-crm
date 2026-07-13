# contamóvil — CRM

Back-office multi-tenant de **contamóvil**: gestión de tenants y clientes con dashboard de métricas. Desarrollado con **Next.js (App Router, SSR real)**, **TypeScript estricto**, **TailwindCSS + shadcn/ui** y **Supabase** (Postgres + Auth + RLS).

Hereda la arquitectura por dominios y la identidad visual de **contamovil-web**.

## 🚀 Tecnologías

- ▲ [Next.js](https://nextjs.org/) 16 (App Router, Server Components y Server Actions)
- ⌨️ TypeScript (modo strict)
- 🎨 [TailwindCSS](https://tailwindcss.com/) 3.4 + [shadcn/ui](https://ui.shadcn.com/)
- 🗄️ [Supabase](https://supabase.com/) (`@supabase/ssr` — sesión en cookies, SSR real)

## 🏗️ Arquitectura

```
src/
├── app/          # Solo rutas y layouts (App Router)
│   ├── (auth)/   # login (público)
│   └── (app)/    # dashboard, tenants, clients (protegido, valida sesión en servidor)
├── auth/         # Dominio de autenticación (Server Actions + componentes)
├── domains/      # Dominios de negocio: cada uno con components/, actions.ts,
│                 # queries.ts (server-only) y types.ts
└── shared/       # ui/ (shadcn), components/, layouts/, lib/ (supabase, utils), config/
```

- La sesión se refresca en `src/proxy.ts` (middleware) vía `@supabase/ssr`.
- Las lecturas viven en `queries.ts` (Server Components); las mutaciones en `actions.ts` (Server Actions + `revalidatePath`).
- RLS multi-tenant en Postgres: ver `supabase/migrations/`.

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Variables de entorno (crear .env.local a partir de .env.example)
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...
# SUPABASE_SERVICE_ROLE_KEY=...   (solo servidor; el CRM la usa para visión global multi-tenant)
# CRM_ALLOWED_EMAILS=...          (emails separados por coma con acceso al CRM)

# Iniciar en modo desarrollo
npm run dev
```

## 🧰 Scripts

| Comando         | Descripción            |
| --------------- | ---------------------- |
| `npm run dev`   | Servidor de desarrollo |
| `npm run build` | Build de producción    |
| `npm run start` | Servir el build        |
| `npm run lint`  | ESLint                 |

## 🗄️ Base de datos

El CRM opera sobre la base **existente** de ContaMovil Ventas (esquema multi-tenant con `tenants`, `profiles` y `customers`). Las migraciones propias del CRM están versionadas en `supabase/migrations/` y ya aplicadas en el proyecto remoto.

Puntos clave del modelo:

- `tenants.owner_id` es único: un tenant por dueño. **Crear un tenant = crear el usuario dueño** (los triggers `handle_new_user` y `handle_new_tenant` generan tenant + profile admin automáticamente).
- El estado del tenant se **deriva** de `subscription_valid_until` (NULL o fecha futura = activo).
- Los clientes viven en `customers` (compartida con el POS); el CRM agregó columnas aditivas `document`, `email`, `status`, `updated_at`, `deleted_at` (borrado lógico).
- La RLS de producción queda intacta: el CRM lee/escribe con la **service role key solo en el servidor**, y el acceso se controla con `CRM_ALLOWED_EMAILS`.

## 👤 Alta de un administrador del CRM

1. En el dashboard de Supabase → Authentication → Users → **Add user** (email + contraseña).
2. Agrega ese email a `CRM_ALLOWED_EMAILS` en `.env.local` (y en Vercel al desplegar).
3. Nota: el trigger de onboarding le creará un tenant "Mi Tienda" propio; puedes desactivarlo desde el módulo Tenants o eliminarlo por SQL si no lo quieres en la lista.

## ✉️ Alertas por correo

La acción "Enviar alerta al correo" del módulo Tenants notifica al dueño el estado de su suscripción vía **Brevo**. Configura en `.env.local`:

- `BREVO_API_KEY` — API key de tu cuenta Brevo (Settings → SMTP & API → API Keys).
- `ALERT_FROM_EMAIL` — remitente verificado en Brevo.
- `ALERT_FROM_NAME` — nombre visible del remitente (opcional, default "Contamóvil").

"Desactivar tenant" no borra datos: marca la suscripción como vencida (`subscription_valid_until` = ayer) y **banea en Auth a todos los usuarios del tenant** (no pueden iniciar sesión). "Activar" limpia el vencimiento y desbanea a los usuarios. Los emails de `CRM_ALLOWED_EMAILS` nunca se banean.

## 👥 Usuarios por tenant

Cada fila del módulo Tenants se expande (chevron) para listar los usuarios del tenant (nombre, email, rol admin/vendedor, estado). Desde ese panel se crean usuarios nuevos con "Agregar usuario": se crea la cuenta en Auth, se revierte el tenant automático que genera el trigger de onboarding y se asigna el profile al tenant correcto.
