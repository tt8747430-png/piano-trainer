import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Paint } from './paint'
import { cn } from '@/shared/lib'
import { RowFace } from './RowFace'
import { ROW_CLASS } from './row-class'

export function ChoiceRow({
  title,
  icon,
  paint,
  setting,
  children,
}: {
  title: string
  setting?: string
  icon: LucideIcon
  paint: Paint
  children: ReactNode
}) {
  return (
    <div
      data-setting={setting}
      className={cn(
        ROW_CLASS,
        'hover:bg-transparent',
        '[&_[data-slot=select-trigger]]:max-w-[55%] [&_[data-slot=select-trigger]]:shrink [&_[data-slot=select-trigger]]:border-transparent [&_[data-slot=select-trigger]]:bg-transparent [&_[data-slot=select-trigger]]:px-2 [&_[data-slot=select-trigger]]:text-muted-foreground [&_[data-slot=select-trigger]:hover]:bg-muted [&_[data-slot=select-value]]:font-normal',
      )}
    >
      <RowFace title={title} icon={icon} paint={paint} end={children} />
    </div>
  )
}
