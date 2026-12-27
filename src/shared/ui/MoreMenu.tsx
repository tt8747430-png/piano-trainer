import { Ellipsis } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { ActionMenu, type MenuItem } from './ActionMenu'
import { ROW_CONTROL } from './row-control'
import { Button } from './primitives/button'
import { useRowFocus } from './use-row-focus'

export function MoreMenu({
  actions,
  label,
  on = 'bar',
  className,
}: {
  actions: readonly MenuItem[]
  label?: string
  on?: 'bar' | 'row'
  className?: string
}) {
  const { t } = useTranslation('common')
  const name = label ?? t('more')
  const rowFocus = useRowFocus()
  const shown = actions.filter((action) => !action.hidden)
  const only = shown.length === 1 ? shown[0] : undefined
  const look =
    on === 'bar'
      ? ({ variant: 'bar', className } as const)
      : ({ variant: 'ghost', className: cn(ROW_CONTROL, className), ...rowFocus } as const)
  if (shown.length === 0) return null
  if (only?.icon && 'onSelect' in only && only.checked === undefined) {
    const Icon = only.icon
    return (
      <Button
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
      label={name}
      align="end"
      trigger={<Ellipsis aria-hidden />}
      render={<Button {...look} size="icon" aria-label={name} title={name} />}
      actions={actions}
    />
  )
}
