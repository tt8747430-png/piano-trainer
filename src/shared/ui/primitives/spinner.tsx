import { cn } from '@/shared/lib'
import { LoaderCircle } from 'lucide-react'

function Spinner({ className, ...props }: React.ComponentProps<'svg'>) {
  return (
    <LoaderCircle
      data-slot="spinner"
      aria-hidden="true"
      className={cn('size-4 motion-safe:animate-spin', className)}
      {...props}
    />
  )
}

export { Spinner }
