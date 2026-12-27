import { X } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@piano/ui/lib'
import { Button } from '@piano/ui/primitives/button'
import { DialogClose, DialogTitle } from '@piano/ui/primitives/dialog'

export function WindowHeader({
  title,
  back,
  closeLabel,
  inset = 'thing',
}: {
  title: ReactNode
  back?: ReactNode
  closeLabel: string
  inset?: 'app' | 'thing'
}) {
  return (
    <header
      className={cn(
        'flex h-14 shrink-0 items-center gap-1 border-b border-border pr-2',
        back ? 'pl-3' : inset === 'app' ? 'pl-6' : 'pl-8',
      )}
    >
      {back}
      <DialogTitle className="flex-1 font-sans text-lg/5 font-semibold">{title}</DialogTitle>
      <DialogClose
        render={<Button variant="ghost" size="icon" aria-label={closeLabel} title={closeLabel} />}
      >
        <X aria-hidden />
      </DialogClose>
    </header>
  )
}
