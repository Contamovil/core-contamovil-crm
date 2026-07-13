import { type LucideIcon, Building2, Home, Users } from 'lucide-react'

export interface NavigationItem {
  id: string
  label: string
  href: string
  icon: LucideIcon
}

export const navigationConfig: NavigationItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '/dashboard',
    icon: Home,
  },
  {
    id: 'tenants',
    label: 'Tenants',
    href: '/tenants',
    icon: Building2,
  },
  {
    id: 'clients',
    label: 'Clientes',
    href: '/clients',
    icon: Users,
  },
]
