'use client'

import { useCallback, useState } from 'react'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/shared/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/ui/dialog'
import { CreateClientForm } from './ClientForms'
import type { TenantOption } from './types'

export function CreateClientDialog({ tenants }: { tenants: TenantOption[] }) {
  const [open, setOpen] = useState(false)

  const handleSuccess = useCallback(() => {
    setOpen(false)
    toast.success('Cliente creado correctamente')
  }, [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Nuevo cliente
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo cliente</DialogTitle>
          <DialogDescription>
            Registra un cliente asociado a un tenant.
          </DialogDescription>
        </DialogHeader>
        <CreateClientForm tenants={tenants} onSuccess={handleSuccess} />
      </DialogContent>
    </Dialog>
  )
}
