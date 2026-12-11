import { ChevronDown, Plus } from 'lucide-react'
import { ActionMenu, type MenuAction } from './ActionMenu'
import { Fab, FloatingActions, SpeedDial, SpeedDialAction } from './FloatingActions'
import { Button } from './primitives/button'

interface NewProps {
  readonly label: string
  readonly actions: readonly MenuAction[]
}

export function NewDial({
  label,
  actions,
  quiet = false,
  className,
}: NewProps & { readonly quiet?: boolean; readonly className?: string }) {
  const shown = actions.filter((action) => !action.hidden)
  const only = shown.length === 1 ? shown[0] : undefined
  return (
    <FloatingActions className={className}>
      {only ? (
        <Fab
          label={only.label}
          icon={Plus}
          onClick={only.onSelect}
          variant={quiet ? 'surface' : 'default'}
          className={quiet ? 'border-border' : undefined}
        />
      ) : (
        <SpeedDial label={label} icon={Plus} main quiet={quiet}>
          {shown.toReversed().map((action) => (
            <SpeedDialAction
              key={action.key}
              label={action.label}
              icon={action.icon ?? Plus}
              onClick={action.onSelect}
            />
          ))}
        </SpeedDial>
      )}
    </FloatingActions>
  )
}

export function NewMenu({ label, actions }: NewProps) {
  const shown = actions.filter((action) => !action.hidden)
  const only = shown.length === 1 ? shown[0] : undefined
  if (only) {
    const Icon = only.icon ?? Plus
    return (
      <Button onClick={only.onSelect}>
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
        <>
          <Plus aria-hidden />
          {label}
          <ChevronDown aria-hidden />
        </>
      }
      render={<Button />}
      actions={actions}
    />
  )
}
