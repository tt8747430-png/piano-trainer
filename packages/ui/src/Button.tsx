import { GripVertical } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ButtonBase, type ButtonProps } from './ButtonBase'
import { cn } from './lib/cn'

export type { ButtonIcon, ButtonProps } from './ButtonBase'

const GRIP =
  'cursor-grab touch-none text-muted-foreground active:cursor-grabbing [&_svg]:size-4.5 [&_svg]:stroke-[1.5]'

export function Button(props: ButtonProps) {
  const { t } = useTranslation('common')
  if (!props.drags) return <ButtonBase {...props} />
  const { drags: _drags, ...grip } = props
  return (
    <ButtonBase
      tone="ghost"
      {...grip}
      icon={GripVertical}
      className={cn(GRIP, props.className)}
      aria-roledescription={t('drag.role')}
    />
  )
}
