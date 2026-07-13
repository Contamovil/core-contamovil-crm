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
import { CreateTenantForm } from './TenantForms'

export function CreateTenantDialog() {
  const [open, setOpen] = useState(false)

  const handleSuccess = useCallback(() => {
    setOpen(false)
    toast.success('Tenant creado correctamente')
  }, [])

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Nuevo tenant
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo tenant</DialogTitle>
          <DialogDescription>
            Crea la tienda y la cuenta de su dueño. El tenant y su perfil de
            administrador se generan automáticamente.
          </DialogDescription>
        </DialogHeader>
        <CreateTenantForm onSuccess={handleSuccess} />
      </DialogContent>
    </Dialog>
  )
}
