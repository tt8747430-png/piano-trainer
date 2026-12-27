import { ChevronDown, Plus } from 'lucide-react'
import { LAPTOP, useMediaQuery } from './lib/use-media-query'
import { ActionMenu, type MenuAction } from './ActionMenu'
import { Button } from './primitives/button'
import { RoundButton } from './RoundButton'

export function NewMenu({
  label,
  actions,
  quiet = false,
}: {
  readonly label: string
  readonly actions: readonly MenuAction[]
  readonly quiet?: boolean
}) {
  const laptop = useMediaQuery(LAPTOP)
  const shown = actions.filter((action) => !action.hidden)
  const only = shown.length === 1 ? shown[0] : undefined
  const variant = quiet ? 'bar' : 'default'
  if (shown.length === 0) return null
  if (only) {
    if (!laptop) return <RoundButton label={only.label} icon={Plus} onClick={only.onSelect} />
    const Icon = only.icon ?? Plus
    return (
      <Button variant={variant} onClick={only.onSelect}>
        <Icon aria-hidden data-icon="inline-start" />
        {only.label}
      </Button>
    )
  }
  return (
    <ActionMenu
      label={label}
      align="end"
      trigger={
        laptop ? (
          <>
            <Plus aria-hidden />
            {label}
            <ChevronDown aria-hidden />
          </>
        ) : (
          <Plus aria-hidden />
        )
      }
      render={
        laptop ? (
          <Button variant={variant} />
        ) : (
          <Button variant="bar" size="icon" aria-label={label} title={label} />
        )
      }
      actions={actions}
    />
  )
}
