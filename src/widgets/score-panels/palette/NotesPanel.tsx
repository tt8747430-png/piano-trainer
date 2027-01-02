import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { elementsIn, SLOT_HOOK } from '@piano/ui/lib'
import { PanelLeftClose } from 'lucide-react'
import { NOTES_PANEL } from '@/entities/views'
import {
  Button,
  HiddenPanel,
  PanelEdge,
  sizedBy,
  TileGrid,
  Toolbar,
  usePanelHidden,
} from '@piano/ui'
import { useScoreEditorContext } from '@/features/edit-score'
import { EntryMode } from './EntryMode'
import { ACCIDENTALS, ARTICULATIONS } from './key-lists'
import { DotKey, GraceKey } from './ChoicesKeys'
import { TupletsKey, ValueKeys } from './NoteKeys'
import { CommandKey, CommandKeys, WrittenKeys } from './palette-keys'
import { PaletteAt } from './PaletteAt'
import { useNotesChosen } from './use-notes-chosen'

function KeySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h3 aria-hidden className="pb-1 section-label">
        {title}
      </h3>
      {children}
    </section>
  )
}

const SIGN_GRIDS = {
  accidentals: 'grid-cols-3 auto-rows-[--spacing(11)]',
  lengths:
    'grid-cols-4 auto-rows-[--spacing(12)] [&_[data-slot=note-value]]:text-[length:--spacing(6)]',
} as const

function SignGrid({ of, children }: { of: keyof typeof SIGN_GRIDS; children: ReactNode }) {
  return <TileGrid className={SIGN_GRIDS[of]}>{children}</TileGrid>
}

const VERTICAL = { ArrowDown: 1, ArrowUp: -1 } as const
const isVertical = (key: string): key is keyof typeof VERTICAL => Object.hasOwn(VERTICAL, key)

function keyBelow(
  grid: HTMLElement,
  from: HTMLElement,
  direction: 1 | -1,
): HTMLElement | undefined {
  const at = from.getBoundingClientRect()
  const middle = at.left + at.width / 2
  const beyond = elementsIn(grid, 'button:not([disabled])', HTMLElement)
    .filter((key) => !key.closest('[inert]'))
    .map((key) => ({ key, box: key.getBoundingClientRect() }))
    .filter(({ box }) => (direction > 0 ? box.top >= at.bottom - 1 : box.bottom <= at.top + 1))
  const gap = ({ box }: { box: DOMRect }) =>
    direction > 0 ? box.top - at.bottom : at.top - box.bottom
  const nearest = Math.min(...beyond.map(gap))
  return beyond
    .filter((each) => gap(each) <= nearest + 1)
    .sort(
      (a, b) =>
        Math.abs(a.box.left + a.box.width / 2 - middle) -
        Math.abs(b.box.left + b.box.width / 2 - middle),
    )[0]?.key
}

export function NotesPanel({
  aside,
  onShow,
}: {
  aside: boolean
  onShow: (() => void) | undefined
}) {
  const { t } = useTranslation(['editor', 'common'])
  const { takes } = useScoreEditorContext()
  const chosen = useNotesChosen()
  const panel = useRef<HTMLDivElement>(null)
  const { hidden, setHidden, strip, hider } = usePanelHidden(NOTES_PANEL.panel, aside)
  const show = onShow ?? (() => setHidden(false))
  const onPanelKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const grid = panel.current
    const from = document.activeElement
    const plain = !event.altKey && !event.metaKey && !event.ctrlKey && !event.shiftKey
    if (
      plain &&
      grid &&
      from instanceof HTMLElement &&
      grid.contains(from) &&
      isVertical(event.key)
    ) {
      event.preventDefault()
      keyBelow(grid, from, VERTICAL[event.key])?.focus()
    }
  }
  const edge = (
    <PanelEdge
      {...NOTES_PANEL}
      side="right"
      label={t('common:resize.width')}
      folded={hidden}
      onFold={(next) => (next ? setHidden(true) : show())}
    />
  )
  if (hidden)
    return (
      <HiddenPanel
        name={t('panels.notes')}
        tip={t('common:showPanel', { panel: t('panels.notes') })}
        side="left"
        ref={strip}
        onShow={show}
      >
        {edge}
      </HiddenPanel>
    )
  return (
    <PaletteAt form="toolbar">
      <fieldset disabled={takes.stage !== 'idle'} className="relative flex min-h-0 shrink-0">
        <Toolbar
          ref={panel}
          {...SLOT_HOOK.on('notes-zone')}
          {...sizedBy(NOTES_PANEL.panel)}
          vertical
          label={t('palette.notesPanel')}
          onKeyDown={onPanelKey}
          className="scroll-fade-end flex w-[var(--live-notes,var(--panel-notes))] min-h-0 flex-col gap-3 overflow-y-auto bg-card px-2 pt-2 pb-6 line-e scrollbar-none"
        >
          <EntryMode
            hide={
              <Button
                ref={hider}
                tone="ghost"
                icon={PanelLeftClose}
                label={t('common:hideNamed', { panel: t('panels.notes') })}
                onClick={() => setHidden(true)}
              />
            }
          />
          <KeySection title={t('entry.lengths')}>
            <SignGrid of="lengths">
              <ValueKeys />
              <DotKey />
              <CommandKey command="score/rest-input" />
              <TupletsKey upright />
            </SignGrid>
          </KeySection>
          <KeySection title={t('entry.accidentals')}>
            <SignGrid of="accidentals">
              <CommandKeys commands={ACCIDENTALS} />
            </SignGrid>
          </KeySection>
          <KeySection title={t('entry.joins')}>
            <WrittenKeys written="reason">
              <CommandKeys commands={['score/tie', 'score/line-slur']} />
              <GraceKey />
              <CommandKey command="score/scissors" />
            </WrittenKeys>
          </KeySection>
          <KeySection title={t('entry.articulations')}>
            {chosen ? null : (
              <p className="pb-2 text-sm text-muted-foreground">{t('reason.chooseNote')}</p>
            )}
            <WrittenKeys written="name">
              <CommandKeys commands={ARTICULATIONS} />
            </WrittenKeys>
          </KeySection>
        </Toolbar>
        {edge}
      </fieldset>
    </PaletteAt>
  )
}
