import type { ReactElement } from 'react'
import { cn } from '@/shared/lib'
import { ButtonLink } from './ButtonLink'

export function WideLink({
  label,
  render,
  className,
}: {
  label: string
  render: ReactElement
  className?: string
}) {
  return (
    <ButtonLink
      size="lg"
      className={cn(
        'h-auto min-h-12.5 w-full py-2 text-center leading-snug text-balance whitespace-normal',
        className,
      )}
      render={render}
    >
      {label}
    </ButtonLink>
  )
}
