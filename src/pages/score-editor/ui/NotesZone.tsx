import { useRef, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, useRovingFocus } from '@/shared/lib'
import { useScoreEditorContext } from '../model/editor-context'
import { LineKeys } from './LineKeys'
import { ArticulationKeys } from './MarkKeys'
import { AccidentalKeys, ToolboxKeys, ValueKeys } from './NoteKeys'
import { PaletteFormContext, PaletteTipSide } from './palette-form'

const RULE = 'col-span-full my-1 h-px bg-hairline'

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
  const beyond = [...grid.querySelectorAll<HTMLElement>('button:not([disabled])')]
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
  const box = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const boxKeys = useRovingFocus(box, true)
  const panelKeys = useRovingFocus(panel, true)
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
      return
    }
    panelKeys.onKeyDown(event)
  }
  return (
    <PaletteFormContext value="toolbar">
      <PaletteTipSide value="right">
        <fieldset disabled={takes.stage !== 'idle'} className="flex min-h-0 shrink-0">
          <div
            ref={box}
            role="toolbar"
            aria-label={t('palette.notesToolbox')}
            aria-orientation="vertical"
            {...boxKeys}
            className={cn(
              PRESSED_BLUE,
              'flex w-14 min-h-0 flex-col items-center gap-0.5 overflow-y-auto bg-zone px-1.5 py-2 shadow-[inset_-1px_0_0_var(--color-hairline)] scrollbar-none',
            )}
          >
            <ToolboxKeys />
          </div>
          <div
            ref={panel}
            data-slot="notes-zone"
            role="toolbar"
            aria-label={t('palette.notesPanel')}
            aria-orientation="vertical"
            onFocus={panelKeys.onFocus}
            onKeyDown={onPanelKey}
            className={cn(
              PRESSED_BLUE,
              'grid w-30 min-h-0 auto-rows-min grid-cols-[repeat(2,2.75rem)] content-start justify-center gap-0.5 overflow-y-auto bg-card px-2 pt-2 pb-6 shadow-[inset_-1px_0_0_var(--color-hairline)] scrollbar-none',
            )}
          >
            <ValueKeys />
            <span aria-hidden className={RULE} />
            <AccidentalKeys />
            <span aria-hidden className={RULE} />
            <div className="col-span-full flex justify-center">
              <LineKeys lines={['slur']} />
            </div>
            <span aria-hidden className={RULE} />
            <ArticulationKeys />
          </div>
        </fieldset>
      </PaletteTipSide>
    </PaletteFormContext>
  )
}
