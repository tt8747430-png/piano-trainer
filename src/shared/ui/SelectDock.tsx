import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { FloatingActions } from './FloatingActions'
import { Toolbar } from './Toolbar'
import { Button } from '@/shared/ui/primitives/button'

export function SelectAct({
  label,
  icon: Icon,
  onClick,
  disabled = false,
  destructive = false,
}: {
  label: string
  icon: LucideIcon
  onClick: () => void
  disabled?: boolean
  destructive?: boolean
}) {
  return (
    <Button
      variant="ghost"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'h-13 min-w-0 flex-1 flex-col gap-0.5 rounded-pill px-1 text-xs large-text:text-[3vw] font-semibold whitespace-nowrap',
        destructive && 'text-destructive',
      )}
    >
      <Icon aria-hidden className="size-5" />
      {label}
    </Button>
  )
}

export function SelectDock({
  label,
  inSheet = false,
  className,
  children,
}: {
  label: string
  inSheet?: boolean
  className?: string
  children: ReactNode
}) {
  const bar = (
    <Toolbar
      label={label}
      data-takes-tab-bar=""
      className={cn(
        'glass flex h-17 items-center gap-2 rounded-pill px-2',
        inSheet ? 'mx-auto w-full max-w-110' : 'w-[min(32.5rem,calc(100vw-2rem))]',
        className,
      )}
    >
      {children}
    </Toolbar>
  )
  return inSheet ? (
    <div className="sticky bottom-4 z-10">{bar}</div>
  ) : (
    <FloatingActions floats className="justify-center">
      {bar}
    </FloatingActions>
  )
}
