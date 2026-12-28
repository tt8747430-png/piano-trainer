import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, elementsIn, SLOT_HOOK } from '@piano/ui/lib'
import { PanelLeftClose } from 'lucide-react'
import { Button, HiddenPanel, PanelEdge, Toolbar, usePanelHidden } from '@piano/ui'
import { useScoreEditorContext } from '@/features/edit-score'
import { EntryMode } from './EntryMode'
import { LineKeys } from './LineKeys'
import { ArticulationKeys } from './MarkKeys'
import {
  AccidentalKeys,
  DotKey,
  GraceKey,
  RestKey,
  ScissorsKey,
  TieKey,
  TupletsKey,
  ValueKeys,
} from './NoteKeys'
import { WrittenKeys } from './palette-keys'
import { PaletteFormContext, PaletteTipSide } from './palette-form'
import { useNotesChosen } from './use-notes-chosen'

function NamedKeys({
  title,
  about,
  written,
  children,
}: {
  title: string
  about?: string | undefined
  written: 'name' | 'reason'
  children: ReactNode
}) {
  return (
    <section aria-label={title}>
      <h3 aria-hidden className="px-1.5 pb-1 section-label">
        {title}
      </h3>
      {about ? <p className="px-1.5 pb-1.5 text-sm text-muted-foreground">{about}</p> : null}
      <WrittenKeys written={written}>{children}</WrittenKeys>
    </section>
  )
}

function Keys({
  title,
  tall = false,
  children,
}: {
  title: string
  tall?: boolean
  children: ReactNode
}) {
  return (
    <section aria-label={title}>
      <h3 aria-hidden className="px-1.5 pb-1 section-label">
        {title}
      </h3>
      <div
        className={cn(
          'grid grid-cols-4 overflow-hidden rounded-control border border-border has-focus-visible:overflow-visible [&_button]:w-full [&_button]:rounded-none [&_button]:shadow-[1px_0_0_var(--color-border),0_1px_0_var(--color-border)] [&_button]:hover:not-aria-pressed:bg-muted',
          tall
            ? '[&_button]:h-12 [&_[data-slot=note-value]]:translate-y-1.5 [&_[data-slot=note-value]]:text-2xl'
            : '[&_button]:h-11',
        )}
      >
        {children}
      </div>
    </section>
  )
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

export function NotesZone() {
  const { t } = useTranslation(['editor', 'common'])
  const { takes } = useScoreEditorContext()
  const chosen = useNotesChosen()
  const panel = useRef<HTMLDivElement>(null)
  const [hidden, setHidden] = usePanelHidden('notes')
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
  if (hidden)
    return (
      <HiddenPanel
        name={t('panels.notes')}
        tip={t('common:showPanel', { panel: t('panels.notes') })}
        side="left"
        onShow={() => setHidden(false)}
      />
    )
  return (
    <PaletteFormContext value="toolbar">
      <PaletteTipSide value="right">
        <fieldset disabled={takes.stage !== 'idle'} className="relative flex min-h-0 shrink-0">
          <Toolbar
            ref={panel}
            {...SLOT_HOOK.on('notes-zone')}
            vertical
            label={t('palette.notesPanel')}
            onKeyDown={onPanelKey}
            className="flex w-[var(--panel-notes,18rem)] min-h-0 flex-col gap-2.5 overflow-y-auto bg-card px-2 pt-2 pb-6 shadow-[inset_-1px_0_0_var(--color-border)] scrollbar-none"
          >
            <EntryMode
              hide={
                <Button
                  tone="ghost"
                  icon={PanelLeftClose}
                  label={t('common:hideNamed', { panel: t('panels.notes') })}
                  onClick={() => setHidden(true)}
                />
              }
            />
            <Keys title={t('entry.lengths')} tall>
              <ValueKeys />
              <DotKey />
              <RestKey />
              <TupletsKey upright />
            </Keys>
            <Keys title={t('entry.accidentals')}>
              <AccidentalKeys />
            </Keys>
            <NamedKeys title={t('entry.joins')} written="reason">
              <TieKey />
              <LineKeys lines={['slur']} />
              <GraceKey />
              <ScissorsKey />
            </NamedKeys>
            <NamedKeys
              title={t('entry.articulations')}
              about={chosen ? undefined : t('reason.chooseNote')}
              written="name"
            >
              <ArticulationKeys />
            </NamedKeys>
          </Toolbar>
          <PanelEdge
            panel="notes"
            side="right"
            label={t('common:resize.width')}
            start={288}
            least={240}
            most={440}
            onFold={() => setHidden(true)}
          />
        </fieldset>
      </PaletteTipSide>
    </PaletteFormContext>
  )
}
