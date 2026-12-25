import type { ReactNode } from 'react'
import { Button } from '@/shared/ui/primitives/button'

export function FieldButton({
  label,
  disabled = false,
  pressed,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  pressed?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      disabled={disabled}
      onPointerDown={(event) => event.preventDefault()}
      onClick={onClick}
      className="rounded-control"
    >
      {children}
    </Button>
  )
}
