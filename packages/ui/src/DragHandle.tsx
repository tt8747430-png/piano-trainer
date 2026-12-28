import { GripVertical } from 'lucide-react'
import type { ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import { cn } from './lib/cn'

export function DragHandle({
  label,
  className,
  ...props
}: { label: string } & Omit<ComponentProps<'button'>, 'children'>) {
  const { t } = useTranslation('common')
  return (
    <Button
      tone="ghost"
      label={label}
      icon={GripVertical}
      className={cn(
        'cursor-grab touch-none text-muted-foreground active:cursor-grabbing [&_svg]:size-4.5 [&_svg]:stroke-[1.5]',
        className,
      )}
      {...props}
      aria-roledescription={t('drag.role')}
    />
  )
}
