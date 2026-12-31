import { OWN_TIP_HOOK, PlayButton } from '@piano/ui'
import { ScoreView, SheetStatus, type ShownKeys } from '@piano/ui/music'
import type { ScoreLayout } from '@piano/ui/score'
import {
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { printedSymbol, type Tick } from '@piano/music'
import { notate, type StaffId, type TimedMusic } from '@piano/music/notation'
import { runSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import {
  cn,
  dataHook,
  elementsIn,
  LARGE_TEXT,
  SLOT_HOOK,
  useElementSize,
  useMediaQuery,
  useNoteSpelling,
} from '@piano/ui/lib'
import {
  LAST_LINE_STRETCH,
  musicLines,
  REACH,
  roomAbove,
  SIGN_RISE,
  soleStaff,
  type MusicLine,
  type MusicSize,
} from '../model/music-lines'
import { notesShown } from '../model/marks'
import { namesAt, noteColumns, passage } from '../model/staff-taps'
import { useStaffPlayhead } from '../model/use-staff-playhead'

const LETTER_GAP = 12
const BAND_INSET = 4
const NOTE_STOP_HOOK = dataHook<number>('note')
const LIT_HOOK = dataHook('lit')
const BAR_BAND = { normal: 24, large: 36 } as const
const SPOT_ROOM = 5

interface Bar {
  readonly from: Tick
  readonly to: Tick
  readonly symbol: string | undefined
}

interface Edges {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

function headsBox(heads: readonly Edges[]): Edges | null {
  if (heads.length === 0) return null
  return {
    left: Math.min(...heads.map((head) => head.left)),
    right: Math.max(...heads.map((head) => head.right)),
    top: Math.min(...heads.map((head) => head.top)),
    bottom: Math.max(...heads.map((head) => head.bottom)),
  }
}

function barsIn(music: TimedMusic): Bar[] {
  return music.bars.map((bar, i) => {
    const symbol = music.plain
      ? undefined
      : music.chords.find(({ startTick }) => startTick === bar.startTick)?.symbol
    return {
      from: bar.startTick,
      to: music.bars[i + 1]?.startTick ?? Number.POSITIVE_INFINITY,
      symbol: symbol === undefined ? undefined : printedSymbol(symbol),
    }
  })
}

function RoomAbove({ px, onNeed }: { px: number; onNeed: (px: number) => void }) {
  const need = useEffectEvent(onNeed)
  useLayoutEffect(() => need(px), [px])
  return null
}

function BarButton({
  bar,
  number,
  caption,
  pressed,
  inset,
  onPlay,
  ...box
}: {
  bar: Bar
  number: number
  caption: string | undefined
  pressed: boolean
  inset: number
  onPlay: () => void
  left: number
  width: number
  top: number
  height: number
}) {
  const { t } = useTranslation('music')
  const said = bar.symbol
    ? caption
      ? t('playBarChordCaption', {
          n: number,
          symbol: bar.symbol,
          caption: printedSymbol(caption),
        })
      : t('playBarChord', { n: number, symbol: bar.symbol })
    : t('playBar', { n: number })
  return (
    <button
      type="button"
      aria-label={said}
      aria-pressed={pressed}
      onClick={onPlay}
      className={cn(
        "absolute z-score-zone flex items-start reacts rounded-control px-1 aria-pressed:bg-play aria-pressed:text-ink pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:top-[calc(100%-44px)] pointer-coarse:before:bottom-0 pointer-coarse:before:content-['']",
        bar.symbol
          ? 'font-score text-sm font-semibold text-ground-ink large-text:text-[min(var(--text-sm),5vw)]'
          : 'text-xs font-semibold text-muted-foreground tabular-nums',
      )}
      style={box}
    >
      {bar.symbol && Number.isFinite(inset) ? (
        <span className="shrink-[9999]" style={{ flexBasis: Math.max(0, inset - BAND_INSET) }} />
      ) : null}
      <span>
        {bar.symbol ?? number}
        {bar.symbol && caption ? (
          <span className="ml-1 font-sans text-xs font-medium text-muted-foreground large-text:text-[min(var(--text-xs),4vw)]">
            {printedSymbol(caption)}
          </span>
        ) : null}
      </span>
    </button>
  )
}

function VoiceLetters({ heads, voices }: { heads: readonly Edges[]; voices: readonly string[] }) {
  const upwards = heads.toSorted((a, b) => b.top + b.bottom - (a.top + a.bottom))
  if (upwards.length !== voices.length) return null
  const tops = upwards.reduce<number[]>((above, head) => {
    const own = (head.top + head.bottom) / 2 - 6
    const under = above.at(-1)
    return [...above, under === undefined ? own : Math.min(own, under - LETTER_GAP)]
  }, [])
  return upwards.map((head, voice) => (
    <span
      key={voice}
      aria-hidden
      className="pointer-events-none absolute z-raised bg-(--ground,var(--background)) px-px text-xs leading-none font-semibold text-muted-foreground"
      style={{ left: head.right + 2, top: tops[voice] }}
    >
      {voices[voice]}
    </span>
  ))
}

export function WrittenMusic({
  music,
  tempo,
  size = 'example',
  title,
  label,
  shows = 'names',
  captions,
  voices,
  muted,
  sounding: heardAt = null,
  keysAt,
  onShow,
}: {
  music: TimedMusic
  tempo: number
  size?: MusicSize
  title?: ReactNode
  label?: string
  shows?: 'names' | 'fingers' | 'notes'
  captions?: readonly (string | undefined)[] | undefined
  voices?: readonly string[] | undefined
  muted?: StaffId | undefined
  sounding?: Tick | null
  keysAt?: (bar: number) => ShownKeys | undefined
  onShow?: (shown: ShownKeys, bar?: number) => void
}) {
  const { t } = useTranslation('music')
  const spell = useNoteSpelling()
  const playback = usePlayback<string>()
  const band = BAR_BAND[useMediaQuery(LARGE_TEXT) ? 'large' : 'normal']
  const root = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(root)
  const [stop, setStop] = useState<Tick | null>(null)
  const [over, setOver] = useState<Tick | null>(null)
  const [rooms, setRooms] = useState<Readonly<Record<number, number>>>({})
  const staff = soleStaff(music)
  const score = useMemo(() => notate(music), [music])
  const bars = useMemo(() => barsIn(music), [music])
  const ticks = useMemo(
    () => [...new Set(music.notes.map((note) => note.startTick))].toSorted((a, b) => a - b),
    [music],
  )
  const { scale, lines } = useMemo(
    () => (width > 0 ? musicLines(score, { width, size, staff }) : { scale: 1, lines: [] }),
    [score, width, size, staff],
  )
  const play = (id: string, from: Tick, to: Tick) => {
    const heard = passage(music, from, to)
    const whole = bars.findIndex((bar) => bar.from === from && bar.to <= to)
    const shown = keysAt?.(whole) ?? notesShown(heard)
    if (whole < 0) onShow?.(shown)
    else onShow?.(shown, whole)
    playback.toggle(id, () => runSounds(heard, tempo))
  }
  const [kind, at] = playback.playing?.split(':') ?? []
  const playingBar = kind === 'bar' ? bars[Number(at)] : undefined
  const heard = useMemo(
    () => (playingBar ? passage(music, playingBar.from, playingBar.to) : music),
    [music, playingBar],
  )
  const reached = useStaffPlayhead(
    kind === 'note' ? null : playback.handle,
    heard,
    tempo,
    playingBar?.from,
  )
  const sounding = kind === 'note' ? Number(at) : (reached ?? heardAt)
  const lit = [...new Set([sounding, over])].filter((tick) => tick !== null)
  const step = (event: KeyboardEvent<HTMLButtonElement>) => {
    const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (by === 0) return
    const notes = elementsIn(root.current, NOTE_STOP_HOOK.any, HTMLButtonElement)
    const next = notes[notes.indexOf(event.currentTarget) + by]
    if (!next) return
    event.preventDefault()
    next.focus()
    setStop(Number(NOTE_STOP_HOOK.read(next)))
  }
  const named = shows === 'names' && (bars.length > 1 || bars[0]?.symbol !== undefined)
  const drawOver = (line: MusicLine, layout: ScoreLayout) => {
    const stave = staff
      ? layout.staves[staff]
      : { top: layout.staffTop, bottom: layout.staffBottom }
    if (!stave) return null
    const heads = layout.heads ?? []
    const shown = bars.slice(line.from, line.from + line.score.measures.length)
    const highest = Math.min(
      stave.top - REACH,
      ...(shown.some(({ symbol }) => symbol !== undefined)
        ? heads.map((head) => head.top - SIGN_RISE)
        : []),
    )
    const bandTop = highest - band
    return (
      <>
        {lit.map((tick) => {
          const box = headsBox(heads.filter((head) => head.tick === tick))
          return box ? (
            <span
              key={tick}
              aria-hidden
              {...LIT_HOOK.on()}
              className="pointer-events-none absolute rounded-full bg-tint-yellow"
              style={{
                left: box.left - SPOT_ROOM,
                top: box.top - SPOT_ROOM,
                width: box.right - box.left + 2 * SPOT_ROOM,
                height: box.bottom - box.top + 2 * SPOT_ROOM,
              }}
            />
          ) : null
        })}
        {voices ? (
          <VoiceLetters
            heads={heads.filter((head) => head.tick === layout.onsets[0]?.tick)}
            voices={voices}
          />
        ) : null}
        {named
          ? layout.measures.map((measure, i) => {
              const bar = shown[i]
              const place = line.from + i
              if (!bar) return null
              const starts = heads.filter((head) => head.tick === bar.from)
              return (
                <BarButton
                  key={place}
                  bar={bar}
                  number={place + 1}
                  caption={captions?.[place]}
                  pressed={playback.playing === `bar:${place}`}
                  inset={Math.min(...starts.map((head) => head.left)) - measure.x}
                  onPlay={() => play(`bar:${place}`, bar.from, bar.to)}
                  left={measure.x}
                  width={measure.width}
                  top={bandTop}
                  height={band}
                />
              )
            })
          : null}
        {noteColumns(layout.onsets).map((column) => {
          const place = ticks.indexOf(column.tick)
          const box = headsBox(heads.filter((head) => head.tick === column.tick))
          if (place < 0) return null
          return (
            <button
              key={column.tick}
              type="button"
              {...NOTE_STOP_HOOK.on(column.tick)}
              {...OWN_TIP_HOOK.on()}
              tabIndex={(stop ?? ticks[0]) === column.tick ? 0 : -1}
              onKeyDown={step}
              onFocus={() => setStop(column.tick)}
              aria-label={t('playNotes', { notes: namesAt(music, column.tick, spell) })}
              aria-pressed={playback.playing === `note:${column.tick}`}
              onClick={() =>
                play(
                  `note:${column.tick}`,
                  column.tick,
                  ticks[place + 1] ?? Number.POSITIVE_INFINITY,
                )
              }
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setOver(column.tick)
              }}
              onPointerLeave={() => setOver(null)}
              className="group absolute z-score-zone focus-visible:outline-none"
              style={{
                left: column.left,
                width: column.width,
                top: stave.top - REACH,
                height: stave.bottom - stave.top + 2 * REACH,
              }}
            >
              {box ? (
                <span
                  aria-hidden
                  className="pointer-events-none absolute rounded-inner group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-(--focus-ring)"
                  style={{
                    left: box.left - column.left,
                    top: box.top - (stave.top - REACH),
                    width: box.right - box.left,
                    height: box.bottom - box.top,
                  }}
                />
              ) : null}
            </button>
          )
        })}
        <RoomAbove
          px={named ? Math.max(0, -bandTop) : 0}
          onNeed={(px) =>
            setRooms((was) => (was[line.from] === px ? was : { ...was, [line.from]: px }))
          }
        />
      </>
    )
  }
  const Tag = title === undefined ? 'div' : 'figure'
  return (
    <Tag
      {...(label === undefined ? {} : { role: 'group', 'aria-label': label })}
      className="isolate flex w-full min-w-0 flex-col gap-2"
    >
      {title === undefined ? null : (
        <div className="flex min-h-11 items-center gap-3">
          <div className="relative z-score-target">
            <PlayButton
              label={t('play')}
              playing={playback.playing === 'all'}
              onPlay={() => playback.toggle('all', () => runSounds(music, tempo))}
            />
          </div>
          <figcaption className="part-title">{title}</figcaption>
        </div>
      )}
      <div
        ref={root}
        {...SLOT_HOOK.on('written-music')}
        className={cn(
          'flex w-full min-w-0 flex-col gap-3',
          size === 'subject' && lines.length === 1 ? 'items-center' : 'items-start',
        )}
      >
        <SheetStatus>
          {lines.map((line) => (
            <div
              key={line.from}
              style={{
                paddingTop:
                  rooms[line.from] ?? (named ? roomAbove(line, { scale, band, staff }) : 0),
              }}
            >
              <ScoreView
                score={line.score}
                timeBefore={line.timeBefore}
                next={line.next}
                staff={staff}
                muted={muted}
                scale={scale}
                fill={width}
                stretchLastPast={LAST_LINE_STRETCH}
                waitingWidth={line.width}
                fingers={shows === 'fingers'}
              >
                {(layout) => drawOver(line, layout)}
              </ScoreView>
            </div>
          ))}
        </SheetStatus>
      </div>
    </Tag>
  )
}
