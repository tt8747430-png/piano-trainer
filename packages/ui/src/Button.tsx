import { ChevronLeft, GripVertical, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ButtonBase, type ButtonProps } from './ButtonBase'
import { cn } from './lib/cn'
import { useUp } from './lib/up'

export type { ButtonIcon, ButtonProps } from './ButtonBase'

const GRIP =
  'cursor-grab touch-none text-muted-foreground active:cursor-grabbing [&_svg]:size-4.5 [&_svg]:stroke-[1.5]'

export function Button(props: ButtonProps) {
  const { t } = useTranslation('common')
  const up = useUp()
  if (props.drags) {
    const { drags: _drags, leaves: _leaves, ...grip } = props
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
  if (props.leaves) {
    const { leaves, drags: _drags, label, ...way } = props
    return (
      <ButtonBase
        tone="ghost"
        onClick={up}
        {...way}
        label={label ?? t(leaves)}
        icon={leaves === 'close' ? X : ChevronLeft}
      />
    )
  }
  return <ButtonBase {...props} />
}
