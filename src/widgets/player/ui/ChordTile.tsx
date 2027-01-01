import { Button } from '@piano/ui'
import { ChordSymbol, symbolLetters } from '@piano/ui/music'
import { memo, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { ProgressionNames } from '@/entities/settings'
import {
  cn,
  followDrag,
  HOLDS_HOOK,
  motionReduced,
  useSortableItem,
  keepInSight,
} from '@piano/ui/lib'
import { CHORD_BEATS } from '@piano/music/arrangement'
import { chordSymbol, printedSymbol, type Chord, type Key } from '@piano/music'
import { boxName } from '../model/box-name'
import { gridCells, revealChord, ARROWS, tileToward } from './tile-focus'
import type { BoxPlace } from '../model/engine'
import { CHART_HOOK, tilePlace } from './dom-hooks'

export interface TileActs {
  open(place: BoxPlace, typed?: string): void
  select(place: BoxPlace): void
  remove(place: BoxPlace): void
  resize(place: BoxPlace, beats: number): void
  play(place: BoxPlace): void
  move(place: BoxPlace, step: -1 | 1): void
}

export function LandingLine({ side, joined }: { side: 'start' | 'end'; joined?: boolean }) {
  return (
    <span
      aria-hidden
      data-slot="landing-line"
      className={cn(
        'absolute inset-y-0 z-raised w-0.75 rounded-full bg-chosen-edge',
        side === 'start' ? '-translate-x-1/2' : 'translate-x-1/2',
        side === 'start' ? (joined ? '-left-0.5' : '-left-1') : joined ? '-right-0.5' : '-right-1',
      )}
    />
  )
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
    <span className="grid min-h-15 min-w-16 place-items-start layer px-2 pt-1 text-xl font-medium whitespace-nowrap">
      <ChordSymbol symbol={boxName(chord, musicKey, names)} />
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
  const { attributes, listeners, setNodeRef, style, isDragging, isOver, active, activeIndex } =
    useSortableItem({ id })
  const landsAfter = activeIndex >= 0 && activeIndex < index
  const symbol = printedSymbol(chordSymbol(chord))
  const name = boxName(chord, musicKey, names)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const tile = box.current
    if (!lit || !tile) return
    const bring = () =>
      tile.scrollIntoView({
        block: 'nearest',
        behavior: motionReduced() ? 'instant' : 'smooth',
      })
    bring()
    return keepInSight(tile, bring)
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
      const chart = event.currentTarget.closest(CHART_HOOK.any)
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
    let next = beats
    followDrag(
      event,
      (moved) => {
        next = Math.min(
          CHORD_BEATS.max,
          Math.max(CHORD_BEATS.min, beats + Math.round((moved.clientX - from) / perBeat)),
        )
        setStretch(next)
      },
      () => {
        if (next !== beats) acts.resize(place, next)
      },
      () => setStretch(null),
    )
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
        ...style,
      }}
    >
      <div
        ref={box}
        {...attributes}
        {...listeners}
        role="button"
        tabIndex={0}
        {...tilePlace({ section, index })}
        {...HOLDS_HOOK.on()}
        aria-roledescription={t('chordPlayer.tile')}
        aria-describedby={undefined}
        aria-description={t('chordPlayer.tileKeys')}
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
          '@container relative flex h-15 min-w-0 flex-1 scroll-mt-4 scroll-mb-[min(152px,25dvh)] cursor-grab touch-manipulation items-start overflow-hidden rounded-inner pt-1 select-none active:cursor-grabbing lg:h-19 lg:scroll-mb-[min(184px,25dvh)]',
          shown === 1 ? 'px-1' : 'px-2',
          active ? 'reacts-not' : 'reacts',
          lit && 'bg-play text-ink',
          lit && selected && 'ring-2 ring-foreground ring-inset',
          !lit && selected && 'chosen-picture',
          !lit && !selected && 'bg-card',
          !selected && 'line-out',
        )}
      >
        <span className="max-w-full chord-fit pt-[max(0px,calc(12px-0.6em))] leading-tight font-medium">
          <ChordSymbol symbol={name} breaks="parts" />
        </span>
        <span aria-hidden className="absolute inset-x-0 bottom-0 flex h-2.5">
          {Array.from({ length: shown }, (_, tick) => (
            <span key={tick} className="flex flex-1 items-end justify-center">
              <span
                className={cn(
                  'w-[1.5px]',
                  litBeat === tick ? 'h-2.5 bg-current' : 'h-1.5 bg-current/45',
                )}
              />
            </span>
          ))}
        </span>
      </div>
      {isOver && !isDragging ? (
        <LandingLine
          side={landsAfter ? 'end' : 'start'}
          joined={landsAfter ? joinEnd : joinStart}
        />
      ) : null}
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
            'absolute inset-y-0 z-raised flex w-6 cursor-ew-resize touch-none items-center justify-end',
            joinEnd ? '-right-0.5 pr-0.5' : '-right-1 pr-1',
          )}
        >
          <span className="h-[55%] w-1 rounded-full bg-chosen-edge" />
        </span>
      ) : null}
      {wrong ? (
        <Button
          tone="ghost"
          label={wrong}
          onClick={() => acts.open({ section, index: wrongAt })}
          className="absolute -top-5 -right-5 z-raised reacts-not"
          icon={
            <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden>
              <circle cx="12" cy="12" r="11" className="fill-destructive" />
              <path
                d="M12 6.5v7M12 17.2v.3"
                className="stroke-destructive-foreground"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
            </svg>
          }
        />
      ) : null}
    </li>
  )
})
