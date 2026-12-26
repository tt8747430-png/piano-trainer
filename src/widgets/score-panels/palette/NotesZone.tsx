import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, elementsIn, SLOT_HOOK } from '@/shared/lib'
import { Toolbar } from '@/shared/ui'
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
import { PaletteFormContext, PaletteTipSide } from './palette-form'

function Keys({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title}>
      <h3 aria-hidden className="px-1.5 pb-1 caps">
        {title}
      </h3>
      <div className="grid grid-cols-[repeat(4,2.75rem)] justify-center gap-y-1">{children}</div>
    </section>
  )
}

const PRESSED_BLUE =
  '[&_[aria-pressed=true]]:bg-link! [&_[aria-pressed=true]]:text-background! [&_[aria-pressed=true]]:shadow-none!'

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
  const { t } = useTranslation('editor')
  const { takes } = useScoreEditorContext()
  const panel = useRef<HTMLDivElement>(null)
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
  return (
    <PaletteFormContext value="toolbar">
      <PaletteTipSide value="right">
        <fieldset disabled={takes.stage !== 'idle'} className="flex min-h-0 shrink-0">
          <Toolbar
            ref={panel}
            {...SLOT_HOOK.on('notes-zone')}
            vertical
            label={t('palette.notesPanel')}
            onKeyDown={onPanelKey}
            className={cn(
              PRESSED_BLUE,
              'flex w-49 min-h-0 flex-col gap-2.5 overflow-y-auto bg-card px-2 pt-2 pb-6 shadow-[inset_-1px_0_0_var(--color-hairline)] scrollbar-none',
            )}
          >
            <EntryMode />
            <Keys title={t('entry.lengths')}>
              <ValueKeys />
              <DotKey />
              <RestKey />
              <TupletsKey upright />
            </Keys>
            <Keys title={t('entry.accidentals')}>
              <AccidentalKeys />
            </Keys>
            <Keys title={t('entry.joins')}>
              <TieKey />
              <LineKeys lines={['slur']} />
              <GraceKey />
              <ScissorsKey />
            </Keys>
            <Keys title={t('entry.articulations')}>
              <ArticulationKeys />
            </Keys>
          </Toolbar>
        </fieldset>
      </PaletteTipSide>
    </PaletteFormContext>
  )
}
