import { Ellipsis } from 'lucide-react'
import type { Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { ActionMenu, type MenuAction } from './ActionMenu'
import { ROW_CONTROL } from './library-row-class'
import { Button } from './primitives/button'

export function MoreMenu({
  actions,
  label,
  on = 'bar',
  className,
  ref,
}: {
  actions: readonly MenuAction[]
  label?: string
  on?: 'bar' | 'row'
  className?: string
  ref?: Ref<HTMLButtonElement>
}) {
  const { t } = useTranslation('common')
  const name = label ?? t('more')
  const shown = actions.filter((action) => !action.hidden)
  const only = shown.length === 1 ? shown[0] : undefined
  const look =
    on === 'bar'
      ? ({ variant: 'bar', className } as const)
      : ({ variant: 'ghost', className: cn(ROW_CONTROL, className) } as const)
  if (shown.length === 0) return null
  if (only?.icon && only.checked === undefined) {
    const Icon = only.icon
    return (
      <Button
        ref={ref}
        {...look}
        size="icon"
        aria-label={only.label}
        title={only.label}
        onClick={only.onSelect}
      >
        <Icon aria-hidden />
      </Button>
    )
  }
  return (
    <ActionMenu
      ref={ref}
      label={name}
      align="end"
      trigger={<Ellipsis aria-hidden />}
      render={<Button {...look} size="icon" aria-label={name} title={name} />}
      actions={actions}
    />
  )
}
