import * as React from 'react'

import { cn } from '@/shared/lib/utils'

/**
 * Select nativo con el mismo lenguaje visual del Input.
 * Ideal para formularios GET (búsqueda/filtros SSR) y Server Actions.
 */
const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  React.ComponentProps<'select'>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'flex h-[38px] w-full appearance-none rounded-[10px] border border-input bg-card px-3 py-2 text-[13px] shadow-sm transition-all duration-150 focus-visible:outline-none focus-visible:border-[#5B4EDA] focus-visible:shadow-focus-ring disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  >
    {children}
  </select>
))
NativeSelect.displayName = 'NativeSelect'

export { NativeSelect }
