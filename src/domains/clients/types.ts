export type ClientStatus = 'active' | 'inactive'

export interface Client {
  id: string
  tenant_id: string | null
  name: string | null
  phone: string
  document: string | null
  email: string | null
  status: ClientStatus
  created_at: string | null
  tenant: { name: string } | null
}
