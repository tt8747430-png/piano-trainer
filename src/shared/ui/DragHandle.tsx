import { GripVertical } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'

export function DragHandle({
  label,
  className,
  ...props
}: { label: string } & ComponentProps<'button'>) {
  const { t } = useTranslation('common')
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-control text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted active:cursor-grabbing [&_svg]:size-4.5',
        className,
      )}
      {...props}
      aria-roledescription={t('drag.role')}
    >
      <GripVertical aria-hidden strokeWidth={1.5} />
    </button>
  )
}
