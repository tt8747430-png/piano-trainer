import type { LucideIcon } from 'lucide-react'
import type { MenuAction } from './ActionMenu'
import type { Paint } from './paint'
import type { SwipeAction } from './SwipeRow'

export interface RowAction {
  readonly key: string
  readonly label: string
  readonly icon: LucideIcon
  readonly paint: Paint
  readonly onSelect: () => void
  readonly destructive?: boolean
  readonly group?: string
}

export const menuOf = (actions: readonly RowAction[]): MenuAction[] =>
  actions.map(({ key, label, icon, onSelect, destructive, group }) => ({
    key,
    label,
    icon,
    onSelect,
    ...(destructive ? { destructive } : {}),
    ...(group ? { group, unnamed: true } : {}),
  }))

export const swipeOf = (actions: readonly RowAction[], keys: readonly string[]): SwipeAction[] =>
  keys.flatMap((key) => {
    const action = actions.find((each) => each.key === key)
    return action
      ? [
          {
            id: action.key,
            icon: action.icon,
            label: action.label,
            paint: action.paint,
            onAction: action.onSelect,
          },
        ]
      : []
  })
