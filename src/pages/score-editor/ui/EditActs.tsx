import { ClipboardPaste, Copy, Delete, Redo2, Scissors, Undo2 } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { modifierCaps, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { ToolKey } from '@/shared/ui'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'

/** A tool of the acts (the board's TBTN): 44 square, 12 round, its glyph 22; dimmed with its reason. */
export const ACT =
  'size-11 shrink-0 rounded-control border-0 bg-transparent p-0 shadow-none hover:bg-muted active:scale-100 aria-pressed:text-primary-deep [&_svg]:size-5.5'

/** A hairline between the toolbar's groups (TSEP: 1 × 24, 4 either side). */
export function Sep() {
  return <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-border" />
}

/**
 * The acts on what is chosen (R74, the kit's CLIP and ACTS_P; Flat's second row, flat-score-editor
 * 018): Delete, Undo, Redo, Copy, Cut, Paste. On a laptop the toolbar's ink tools in three groups
 * (Delete | Undo Redo | Copy Cut Paste), each tooltip naming its key; on a phone their soft-ink glyphs
 * spread across the row, no hairlines and no keys. Undo and Redo dim with their reason while there is
 * nothing to take back or bring back, or while a take records.
 */
export function EditActs({ phone = false }: { phone?: boolean }) {
  const { t } = useTranslation('editor')
  const { actions, takes } = useScoreEditorContext()
  const recording = takes.stage !== 'idle'
  const canUndo = useEditorState((state) => state.past.length > 0)
  const canRedo = useEditorState((state) => state.future.length > 0)
  const mac = useShortcutsPlatform()
  const { mod, shift } = modifierCaps(mac)
  const keys = (...caps: string[]) => caps.join(mac ? '' : '+')
  const clip = (edit: 'copy' | 'cut' | 'paste') => actions.dispatch({ type: 'clip', edit })
  const act = (
    label: string,
    icon: ReactNode,
    onClick: () => void,
    key: string,
    disabled?: { when: boolean; reason: string },
  ) => (
    <ToolKey
      label={label}
      tip={phone ? label : `${label} · ${key}`}
      tipSide="bottom"
      disabled={disabled?.when}
      reason={disabled?.reason}
      onClick={onClick}
      className={cn(ACT, phone ? 'text-muted-foreground' : 'text-foreground')}
    >
      {icon}
    </ToolKey>
  )
  const groups = [
    [
      act(
        t('deleteNotes'),
        <Delete aria-hidden />,
        () => actions.dispatch({ type: 'delete' }),
        '⌫',
      ),
    ],
    [
      act(
        t('undo'),
        <Undo2 aria-hidden />,
        () => actions.dispatch({ type: 'undo' }),
        keys(mod, 'Z'),
        {
          when: !canUndo || recording,
          reason: t('reason.nothingToUndo'),
        },
      ),
      act(
        t('redo'),
        <Redo2 aria-hidden />,
        () => actions.dispatch({ type: 'redo' }),
        keys(shift, mod, 'Z'),
        { when: !canRedo || recording, reason: t('reason.nothingToRedo') },
      ),
    ],
    [
      act(t('copy'), <Copy aria-hidden />, () => clip('copy'), keys(mod, 'C')),
      act(t('cut'), <Scissors aria-hidden />, () => clip('cut'), keys(mod, 'X')),
      act(t('paste'), <ClipboardPaste aria-hidden />, () => clip('paste'), keys(mod, 'V')),
    ],
  ]
  if (phone)
    return (
      // Under the header, over the page (ACTS_P): 56 tall, 12 in, the card's paper and its soft shadow.
      <div
        role="toolbar"
        aria-label={t('editActs')}
        className="relative z-[19] flex h-14 shrink-0 items-center justify-between bg-card px-3 shadow-[0_2px_6px_rgba(51,41,33,.08)]"
      >
        {groups.flat()}
      </div>
    )
  return (
    <>
      {groups.map((group, index) => (
        <Fragment key={index}>
          {index > 0 ? <Sep /> : null}
          {group}
        </Fragment>
      ))}
    </>
  )
}
