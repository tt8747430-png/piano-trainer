import {
  Archive,
  Eye,
  EyeOff,
  FolderInput,
  Heart,
  HeartOff,
  Pencil,
  Play,
  RotateCcw,
  Settings,
  TextCursorInput,
  Trash2,
  Upload,
  type LucideIcon,
} from 'lucide-react'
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

type ActLook = Pick<RowAction, 'key' | 'icon' | 'paint' | 'destructive'>

export const ROW_ACTS = {
  play: { key: 'play', icon: Play, paint: 'yellow' },
  edit: { key: 'edit', icon: Pencil, paint: 'sky' },
  rename: { key: 'rename', icon: TextCursorInput, paint: 'sky' },
  move: { key: 'move', icon: FolderInput, paint: 'sky' },
  export: { key: 'export', icon: Upload, paint: 'sky' },
  settings: { key: 'settings', icon: Settings, paint: 'sky' },
  show: { key: 'show', icon: Eye, paint: 'sky' },
  restore: { key: 'restore', icon: RotateCcw, paint: 'sky' },
  favourite: { key: 'favourite', icon: Heart, paint: 'sand' },
  unfavourite: { key: 'favourite', icon: HeartOff, paint: 'sand' },
  hide: { key: 'hide', icon: EyeOff, paint: 'plain' },
  archive: { key: 'archive', icon: Archive, paint: 'plain' },
  delete: { key: 'delete', icon: Trash2, paint: 'red', destructive: true },
} as const satisfies Readonly<Record<string, ActLook>>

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
