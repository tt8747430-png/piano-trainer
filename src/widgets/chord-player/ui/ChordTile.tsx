import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { memo, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { ProgressionNames } from '@/entities/settings'
import { cn, LAPTOP, motionReduced } from '@/shared/lib'
import { CHORD_BEATS } from '@/shared/lib/arrangement'
import { chordSymbol, printedSymbol, type Chord, type Key } from '@/shared/lib/music'
import { LeadSymbol, symbolLetters } from '@/shared/ui'
import { boxName } from '../model/box-name'
import type { BoxPlace } from '../model/engine'

const SHEET_ROOM = 448

export function revealChord(tile: HTMLElement) {
  if (matchMedia(LAPTOP).matches) {
    if (innerHeight - tile.getBoundingClientRect().bottom < SHEET_ROOM)
      tile.scrollIntoView({ block: 'start', behavior: 'instant' })
    return
  }
  const chart = tile.closest<HTMLElement>('[data-chart]')
  const behavior = motionReduced() ? 'instant' : 'smooth'
  const bring = (tries: number) => {
    const sheet = document.querySelector<HTMLElement>('[role=dialog][data-swipe-direction=down]')
    if (!sheet || !chart) {
      if (tries > 0) requestAnimationFrame(() => bring(tries - 1))
      else tile.scrollIntoView({ block: 'nearest', behavior })
      return
    }
    const sheetTop = innerHeight - parseFloat(getComputedStyle(sheet).bottom) - sheet.offsetHeight
    const at = tile.getBoundingClientRect()
    const under = at.bottom - (sheetTop - 16)
    const above = at.top - (chart.getBoundingClientRect().top + 16)
    const by = under > 0 ? Math.min(under, above) : Math.min(0, above)
    if (by !== 0) chart.scrollBy({ top: by, behavior })
  }
  requestAnimationFrame(() => bring(10))
}

function gridCells(chart: ParentNode) {
  return [...chart.querySelectorAll<HTMLElement>('ol [aria-roledescription], ol [data-add]')]
}

export const ARROWS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'])

export function tileToward(from: HTMLElement, key: string): HTMLElement | null {
  const tiles = gridCells(from.closest('[data-chart]') ?? document)
  const at = tiles.indexOf(from)
  if (key === 'ArrowLeft') return tiles[at - 1] ?? null
  if (key === 'ArrowRight') return tiles[at + 1] ?? null
  const here = from.getBoundingClientRect()
  const down = key === 'ArrowDown'
  const rows = tiles
    .map((tile) => ({ tile, box: tile.getBoundingClientRect() }))
    .filter(({ box }) => (down ? box.top > here.bottom - 1 : box.bottom < here.top + 1))
  if (rows.length === 0) return null
  const row = down
    ? Math.min(...rows.map(({ box }) => box.top))
    : Math.max(...rows.map(({ box }) => box.top))
  const middle = here.left + here.width / 2
  return (
    rows
      .filter(({ box }) => box.top === row)
      .sort(
        (a, b) =>
          Math.abs(a.box.left + a.box.width / 2 - middle) -
          Math.abs(b.box.left + b.box.width / 2 - middle),
      )[0]?.tile ?? null
  )
}

export interface TileActs {
  open(place: BoxPlace, typed?: string): void
  select(place: BoxPlace): void
  remove(place: BoxPlace): void
  resize(place: BoxPlace, beats: number): void
  play(place: BoxPlace): void
  move(place: BoxPlace, step: -1 | 1): void
}

export function ChordFace({
  chord,
  musicKey,
  names,
}: {
  chord: Chord
  musicKey: Key
  names: ProgressionNames
}) {
  return (
    <span className="grid min-h-[60px] min-w-16 place-items-start rounded-tile bg-card px-2 pt-1 text-[21px] font-medium whitespace-nowrap text-foreground elevation-3">
      <LeadSymbol text={boxName(chord, musicKey, names)} />
    </span>
  )
}

export const ChordTile = memo(function ChordTile({
  id,
  chord,
  beats,
  columns,
  musicKey,
  names,
  lit,
  litBeat,
  selected,
  wrong,
  wrongAt,
  joinStart,
  joinEnd,
  section,
  index,
  acts,
}: {
  id: string
  chord: Chord
  beats: number
  columns: number
  musicKey: Key
  names: ProgressionNames
  lit: boolean
  litBeat: number | null
  selected: boolean
  wrong: string | null
  wrongAt: number
  joinStart: boolean
  joinEnd: boolean
  section: number
  index: number
  acts: TileActs
}) {
  const place: BoxPlace = { section, index }
  const { t } = useTranslation('practice')
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  })
  const symbol = printedSymbol(chordSymbol(chord))
  const name = boxName(chord, musicKey, names)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!lit) return
    box.current?.scrollIntoView({
      block: 'nearest',
      behavior: motionReduced() ? 'instant' : 'smooth',
    })
  }, [lit])
  const [stretch, setStretch] = useState<number | null>(null)
  const shown = stretch ?? beats
  const reveal = () => {
    if (box.current) revealChord(box.current)
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === ' ') {
      event.preventDefault()
      if (!event.repeat) acts.play(place)
      return
    }
    if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      acts.move(place, event.key === 'ArrowLeft' ? -1 : 1)
      return
    }
    listeners?.onKeyDown?.(event)
    if (event.defaultPrevented) return
    if (/^[a-g]$/i.test(event.key) && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault()
      reveal()
      acts.open(place, event.key.toUpperCase())
    } else if (event.key === 'Enter') {
      event.preventDefault()
      reveal()
      acts.open(place)
    } else if (event.key === 'Backspace' || event.key === 'Delete') {
      event.preventDefault()
      const chart = event.currentTarget.closest('[data-chart]')
      const at = chart ? gridCells(chart).indexOf(event.currentTarget) : -1
      acts.remove(place)
      if (chart && at >= 0) requestAnimationFrame(() => gridCells(chart)[at]?.focus())
    } else if (event.shiftKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
      event.preventDefault()
      acts.resize(place, beats + (event.key === 'ArrowRight' ? 1 : -1))
    } else if (ARROWS.has(event.key) && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const next = tileToward(event.currentTarget, event.key)
      if (next) {
        event.preventDefault()
        next.focus()
      }
    }
  }
  const onTap = () => {
    if (!selected) return acts.select(place)
    reveal()
    acts.open(place)
  }
  const onStretch = (event: PointerEvent<HTMLSpanElement>) => {
    event.stopPropagation()
    event.preventDefault()
    const box = event.currentTarget.parentElement?.getBoundingClientRect()
    if (!box) return
    const perBeat = box.width / Math.max(1, Math.min(beats, columns))
    const from = event.clientX
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    let next = beats
    const move = (moved: globalThis.PointerEvent) => {
      next = Math.min(
        CHORD_BEATS.max,
        Math.max(CHORD_BEATS.min, beats + Math.round((moved.clientX - from) / perBeat)),
      )
      setStretch(next)
    }
    const up = () => {
      handle.removeEventListener('pointermove', move)
      handle.removeEventListener('pointerup', up)
      handle.removeEventListener('pointercancel', up)
      setStretch(null)
      if (next !== beats) acts.resize(place, next)
    }
    handle.addEventListener('pointermove', move)
    handle.addEventListener('pointerup', up)
    handle.addEventListener('pointercancel', up)
  }
  const letters = symbolLetters(name)
  return (
    <li
      ref={setNodeRef}
      className={cn('relative flex min-w-0', isDragging && 'opacity-30')}
      style={{
        gridColumn: `span ${Math.min(shown, columns)}`,
        marginInlineStart: joinStart ? -2 : undefined,
        marginInlineEnd: joinEnd ? -2 : undefined,
        transform: CSS.Translate.toString(transform),
        transition,
      }}
    >
      <div
        ref={box}
        {...attributes}
        {...listeners}
        role="button"
        tabIndex={0}
        data-place={`${section}-${index}`}
        aria-roledescription={t('chordPlayer.tile')}
        aria-label={t('chordPlayer.box', {
          chord: name === symbol ? symbol : `${name}, ${symbol}`,
          count: shown,
        })}
        aria-current={lit ? 'true' : undefined}
        aria-pressed={selected}
        title={t('chordPlayer.boxHint')}
        onClick={onTap}
        onKeyDown={onKeyDown}
        style={{ '--line': letters.line, '--raised': letters.raised }}
        className={cn(
          '@container relative flex h-[60px] min-w-0 flex-1 scroll-mt-4 scroll-mb-[min(152px,25dvh)] cursor-grab touch-manipulation items-start overflow-hidden rounded-tile pt-1 select-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing lg:h-[76px] lg:scroll-mb-[min(184px,25dvh)]',
          shown === 1 ? 'px-1' : 'px-2',
          lit ? 'bg-primary/35' : 'bg-card',
          'hover:brightness-95',
          lit || selected
            ? 'shadow-[0_0_0_2px_var(--color-honey-ring)]'
            : 'shadow-[0_0_0_1px_var(--color-border)]',
        )}
      >
        <span className="max-w-full chord-fit truncate pt-[max(0px,calc(12px-0.6em))] leading-tight font-medium text-foreground">
          <LeadSymbol text={name} />
        </span>
        <span aria-hidden className="absolute inset-x-0 bottom-0 flex h-2.5">
          {Array.from({ length: shown }, (_, tick) => (
            <span key={tick} className="flex flex-1 items-end justify-center">
              <span
                className={cn(
                  'w-[1.5px]',
                  litBeat === tick ? 'h-2.5 bg-foreground' : 'h-1.5 bg-muted-foreground/45',
                )}
              />
            </span>
          ))}
        </span>
      </div>
      {selected ? (
        <span
          role="separator"
          aria-orientation="vertical"
          aria-label={t('chordPlayer.resize')}
          title={t('chordPlayer.resize')}
          onPointerDown={onStretch}
          onMouseDown={(event) => event.stopPropagation()}
          onTouchStart={(event) => event.stopPropagation()}
          className={cn(
            'absolute inset-y-0 z-10 flex w-6 cursor-ew-resize touch-none items-center justify-end',
            joinEnd ? '-right-0.5 pr-0.5' : '-right-1 pr-1',
          )}
        >
          <span className="h-[55%] w-1 rounded-pill bg-foreground" />
        </span>
      ) : null}
      {wrong ? (
        <button
          type="button"
          aria-label={wrong}
          title={wrong}
          onClick={() => acts.open({ section, index: wrongAt })}
          className="absolute -top-5 -right-5 z-10 grid size-11 place-items-center"
        >
          <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden>
            <circle cx="12" cy="12" r="11" className="fill-destructive" />
            <path
              d="M12 6.5v7M12 17.2v.3"
              className="stroke-white"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      ) : null}
    </li>
  )
})
