import type { Locale } from '@piano/ui/lib'
import type { Editor } from '@tiptap/core'
import type { TFunction } from 'i18next'
import {
  AudioWaveform,
  BookMarked,
  CircleHelp,
  Copy,
  Grid3x3,
  Heading2,
  Heading3,
  Image,
  KeyboardMusic,
  Layers,
  Link2,
  List,
  ListMusic,
  ListOrdered,
  MoveVertical,
  Music,
  Music2,
  Pilcrow,
  Quote,
  StickyNote,
  Table,
  Trash2,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react'
import { sayUndo, type MenuAction } from '@piano/ui'
import { blockTurn, fixedBlocks, TURN_INTO, type TurnInto } from '../model/doc-blocks'
import { insertableName, nodeName } from './block-names'
import {
  ABOUT_INSERTABLES,
  actOnBlock,
  firstPattern,
  insertBlock,
  INSERTABLES,
  turnInto,
  type Insertable,
  type VersionName,
} from './commands'

const INSERT_ICONS: Record<Insertable, LucideIcon> = {
  text: Pilcrow,
  subheading: Heading3,
  steps: ListOrdered,
  bullets: List,
  table: Table,
  note: StickyNote,
  rule: BookMarked,
  chords: Music,
  grid: Grid3x3,
  scale: TrendingUp,
  interval: MoveVertical,
  notes: Music2,
  voicings: KeyboardMusic,
  pattern: AudioWaveform,
  progression: ListMusic,
  variants: Layers,
  question: CircleHelp,
  link: Link2,
  image: Image,
}

const GROUP_OF: Record<Insertable, 'text' | 'music' | 'learner'> = {
  text: 'text',
  subheading: 'text',
  steps: 'text',
  bullets: 'text',
  table: 'text',
  note: 'text',
  rule: 'text',
  chords: 'music',
  grid: 'music',
  scale: 'music',
  interval: 'music',
  notes: 'music',
  voicings: 'music',
  pattern: 'music',
  progression: 'music',
  variants: 'music',
  question: 'learner',
  link: 'learner',
  image: 'learner',
}

export function insertActions(
  editor: Editor,
  locale: Locale,
  t: TFunction<'learn'>,
  versionName: VersionName,
  before?: () => void,
): MenuAction[] {
  const offered = fixedBlocks(editor.state.doc) === 0 ? ABOUT_INSERTABLES : INSERTABLES
  const kinds = firstPattern() ? offered : offered.filter((kind) => kind !== 'pattern')
  return kinds.map((kind) => ({
    key: kind,
    heading: t(`edit.doc.groups.${GROUP_OF[kind]}`),
    label: insertableName(kind, t),
    icon: INSERT_ICONS[kind],
    onSelect: () =>
      void setTimeout(() => {
        before?.()
        insertBlock(editor, kind, locale, versionName)
      }),
  }))
}

interface InsertGroup {
  readonly label: string
  readonly actions: readonly MenuAction[]
}

export function insertGroups(actions: readonly MenuAction[]): readonly InsertGroup[] {
  const labels = [...new Set(actions.map((action) => action.heading ?? ''))]
  return labels.map((label) => ({
    label,
    actions: actions.filter((action) => (action.heading ?? '') === label),
  }))
}

const TURN_ICONS: Record<TurnInto, LucideIcon> = {
  text: Pilcrow,
  section: Heading2,
  subheading: Heading3,
  steps: ListOrdered,
  bullets: List,
  note: StickyNote,
  takeaway: Quote,
}

export function turnActions(editor: Editor, index: number, t: TFunction<'learn'>): MenuAction[] {
  const { doc } = editor.state
  const node = doc.maybeChild(index)
  const is = node && index >= fixedBlocks(doc) ? blockTurn(node) : null
  if (is === null) return []
  return TURN_INTO.map((into) => ({
    key: `turn-${into}`,
    heading: t('edit.doc.turnInto'),
    label: t(`edit.doc.turn.${into}`),
    icon: TURN_ICONS[into],
    chosen: into === is,
    onSelect: () => turnInto(editor, index, into),
  }))
}

function removeBlockWithUndo(editor: Editor, index: number, t: TFunction<'learn'>): void {
  const node = editor.state.doc.maybeChild(index)
  const name = node ? nodeName(node, t) : ''
  if (!actOnBlock(editor, index, 'remove')) return
  sayUndo(
    t('edit.doc.removed', { name }),
    () => editor.commands.undo(),
    (changed) => {
      editor.on('update', changed)
      editor.on('destroy', changed)
      return () => {
        editor.off('update', changed)
        editor.off('destroy', changed)
      }
    },
  )
}

export const editActions = (editor: Editor, index: number, t: TFunction<'learn'>): MenuAction[] => [
  {
    key: 'duplicate',
    label: t('edit.doc.duplicate'),
    icon: Copy,
    onSelect: () => actOnBlock(editor, index, 'duplicate'),
  },
  {
    key: 'remove',
    label: t('edit.doc.remove'),
    icon: Trash2,
    destructive: true,
    onSelect: () => removeBlockWithUndo(editor, index, t),
  },
]

export function blockActions(editor: Editor, index: number, t: TFunction<'learn'>): MenuAction[] {
  const { doc } = editor.state
  const fixed = index < fixedBlocks(doc) || !doc.maybeChild(index)
  return fixed ? [] : [...turnActions(editor, index, t), ...editActions(editor, index, t)]
}
