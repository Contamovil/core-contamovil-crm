-- CRM: extiende public.customers con campos de gestión.
-- Aditivo y retrocompatible: todas las columnas nuevas son nullable o con default,
-- la app POS/móvil existente no se ve afectada.

alter table public.customers
  add column if not exists document text,
  add column if not exists email text,
  add column if not exists status text not null default 'active',
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists deleted_at timestamptz;

alter table public.customers
  drop constraint if exists customers_status_check;

alter table public.customers
  add constraint customers_status_check check (status in ('active', 'inactive'));

create index if not exists customers_tenant_id_idx on public.customers (tenant_id);

-- Reutiliza la función handle_updated_at() ya existente en el proyecto
drop trigger if exists customers_set_updated_at on public.customers;
create trigger customers_set_updated_at
  before update on public.customers
  for each row execute function public.handle_updated_at();
