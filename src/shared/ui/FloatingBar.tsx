import { Toolbar } from './Toolbar'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

const ORIENTATION = {
  along: 'mx-auto flex-row w-full max-w-[35rem] h-17 px-2',
  column: 'flex-col py-2 px-2',
  aside:
    'mx-auto flex-row w-full max-w-[35rem] h-17 px-2 aside:mx-0 aside:h-auto aside:w-auto aside:flex-col aside:py-2',
  'landscape-phone':
    'mx-auto flex-row w-full max-w-[35rem] h-17 px-2 landscape-phone:mx-0 landscape-phone:h-auto landscape-phone:w-auto landscape-phone:flex-col landscape-phone:py-2',
} as const satisfies Record<string, string>

type Orientation = keyof typeof ORIENTATION

export function FloatingBar({
  label,
  orientation = 'along',
  docked = false,
  className,
  children,
}: {
  label: string
  orientation?: Orientation
  docked?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <Toolbar
      label={label}
      vertical={orientation === 'column'}
      className={cn(
        'flex items-center gap-2',
        docked ? 'w-full justify-between' : 'glass rounded-pill',
        ORIENTATION[orientation],
        className,
      )}
    >
      {children}
    </Toolbar>
  )
}
