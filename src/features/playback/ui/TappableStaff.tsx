import { OWN_TIP_HOOK } from '@piano/ui'
import { LazyScoreView, type ShownKeys } from '@piano/ui/music'
import { useEffectEvent, useLayoutEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import type { PlayHandle } from '@/shared/api/audio'
import { printedSymbol, type Tick } from '@piano/music'
import type { Score, StaffId, TimedMusic } from '@piano/music/notation'
import { runSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { cn, dataHook, elementsIn, LARGE_TEXT, useMediaQuery, useNoteSpelling } from '@piano/ui/lib'
import { notesShown } from '../model/notes-example'
import { namesAt, noteColumns, passage, staffAt } from '../model/staff-taps'
import { useStaffPlayhead } from '../model/use-staff-playhead'

function barSymbol(music: TimedMusic, start: Tick): string | undefined {
  if (music.plain) return undefined
  const symbol = music.chords.find((chord) => chord.startTick === start)?.symbol
  return symbol === undefined ? undefined : printedSymbol(symbol)
}

const REACH = 16
const LETTER_GAP = 12
const BAND_INSET = 4
const NOTE_STOP_HOOK = dataHook<number>('note')
const POINTED_HOOK = dataHook('pointed')
const BAR_BAND = { normal: 24, large: 36 } as const
const SIGN_RISE = 8
const SPOT_ROOM = 5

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

function LineWidth({ px, onWidth }: { px: number; onWidth: (px: number) => void }) {
  const report = useEffectEvent(onWidth)
  useLayoutEffect(() => report(px), [px])
  return null
}

function BandRoom({ px, onNeed }: { px: number; onNeed: (px: number) => void }) {
  useLayoutEffect(() => onNeed(px), [px, onNeed])
  return null
}

export function TappableStaff({
  music,
  score,
  staff,
  scale,
  fill,
  fingers,
  bands = true,
  muted,
  firstBar = 1,
  goesOn = false,
  tempo,
  follow = null,
  playhead = null,
  barShown,
  captions,
  voices,
  onShow,
  onWidth,
}: {
  music: TimedMusic
  score: Score
  staff?: StaffId | undefined
  scale?: number
  fill?: number | undefined
  fingers?: boolean
  bands?: boolean
  muted?: StaffId | undefined
  firstBar?: number
  goesOn?: boolean
  tempo: number
  follow?: PlayHandle | null
  playhead?: Tick | null
  captions?: readonly (string | undefined)[] | undefined
  barShown?: ((bar: number) => ShownKeys | undefined) | undefined
  voices?: readonly string[] | undefined
  onShow?: (shown: ShownKeys) => void
  onWidth?: (px: number) => void
}) {
  const { t } = useTranslation('music')
  const spell = useNoteSpelling()
  const playback = usePlayback<string>()
  const band = BAR_BAND[useMediaQuery(LARGE_TEXT) ? 'large' : 'normal']
  const [stop, setStop] = useState<Tick | null>(null)
  const [room, setRoom] = useState(0)
  const [over, setOver] = useState<Tick | null>(null)
  const bars = useMemo(
    () =>
      music.bars.map((bar, i) => ({
        from: bar.startTick,
        to: music.bars[i + 1]?.startTick ?? Number.POSITIVE_INFINITY,
        symbol: barSymbol(music, bar.startTick),
      })),
    [music],
  )
  const step = (event: KeyboardEvent<HTMLButtonElement>) => {
    const by = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
    if (by === 0) return
    const notes = elementsIn(
      event.currentTarget.parentElement,
      NOTE_STOP_HOOK.any,
      HTMLButtonElement,
    )
    const next = notes[notes.indexOf(event.currentTarget) + by]
    if (!next) return
    event.preventDefault()
    next.focus()
    setStop(Number(NOTE_STOP_HOOK.read(next)))
  }
  const play = (id: string, from: Tick, to: Tick, shown?: ShownKeys) => {
    const heard = passage(music, from, to)
    onShow?.(shown ?? notesShown(heard))
    playback.toggle(id, () => runSounds(heard, tempo))
  }
  const playingTick = playback.playing?.startsWith('note:')
    ? Number(playback.playing.slice('note:'.length))
    : null
  const playingBar = playback.playing?.startsWith('bar:')
    ? bars[Number(playback.playing.slice('bar:'.length))]
    : undefined
  const barMusic = useMemo(
    () => (playingBar ? passage(music, playingBar.from, playingBar.to) : music),
    [music, playingBar],
  )
  const inBar = useStaffPlayhead(
    playingBar ? playback.handle : null,
    barMusic,
    tempo,
    playingBar?.from,
  )
  const inLine = useStaffPlayhead(follow, music, tempo)
  const marked = playingTick ?? inBar ?? playhead ?? inLine
  return (
    <div style={{ paddingTop: room }}>
      <LazyScoreView
        score={score}
        {...(firstBar > 1 && score.measures[0]?.time ? { timeBefore: score.measures[0].time } : {})}
        staff={staff}
        muted={muted}
        {...(scale === undefined ? {} : { scale })}
        fill={fill}
        {...(fingers === undefined ? {} : { fingers })}
        selected={
          marked === null
            ? undefined
            : { staff: staff ?? staffAt(music, marked), from: marked, to: marked + 1 }
        }
      >
        {(layout) => {
          const lines = staff
            ? layout.staves[staff]
            : { top: layout.staffTop, bottom: layout.staffBottom }
          if (!lines) return null
          const named = bands && !fingers && bars.some((bar) => bar.symbol !== undefined)
          const highest = Math.min(
            lines.top - REACH,
            ...(named ? (layout.heads ?? []).map((head) => head.top - SIGN_RISE) : []),
          )
          const bandTop = named ? highest - band : Math.max(BAR_BAND.normal - band, highest - band)
          const columns = noteColumns(layout.onsets)
          const ticks = columns.map((column) => column.tick)
          const onsets = columns.filter((column) =>
            music.notes.some((each) => each.startTick === column.tick),
          )
          const first = voices
            ? (layout.heads ?? [])
                .filter((head) => head.tick === (ticks[0] ?? 0))
                .sort((a, b) => b.top + b.bottom - (a.top + a.bottom))
            : []
          const letterTops = first.reduce<number[]>((tops, head) => {
            const own = (head.top + head.bottom) / 2 - 6
            const under = tops.at(-1)
            return [...tops, under === undefined ? own : Math.min(own, under - LETTER_GAP)]
          }, [])
          const pointed =
            over === null || over === marked
              ? null
              : headsBox((layout.heads ?? []).filter((head) => head.tick === over))
          return (
            <>
              {pointed ? (
                <span
                  aria-hidden
                  {...POINTED_HOOK.on()}
                  className="pointer-events-none absolute rounded-full bg-tint-yellow"
                  style={{
                    left: pointed.left - SPOT_ROOM,
                    top: pointed.top - SPOT_ROOM,
                    width: pointed.right - pointed.left + 2 * SPOT_ROOM,
                    height: pointed.bottom - pointed.top + 2 * SPOT_ROOM,
                  }}
                />
              ) : null}
              {onWidth ? <LineWidth px={layout.width} onWidth={onWidth} /> : null}
              <BandRoom px={Math.max(0, -bandTop)} onNeed={setRoom} />
              {first.length === voices?.length
                ? first.map((head, voice) => (
                    <span
                      key={head.id}
                      aria-hidden
                      className="pointer-events-none absolute z-10 text-xs leading-none font-semibold text-muted-foreground"
                      style={{ left: head.right + 3, top: letterTops[voice] }}
                    >
                      {voices[voice]}
                    </span>
                  ))
                : null}
              {bands &&
              !fingers &&
              (bars.length > 1 || firstBar > 1 || goesOn || bars[0]?.symbol !== undefined)
                ? layout.measures.map((measure, i) => {
                    const bar = bars[i]
                    if (!bar) return null
                    const id = `bar:${i}`
                    const caption = captions?.[i]
                    const chordLeft = Math.min(
                      ...(layout.heads ?? [])
                        .filter((head) => head.tick === bar.from)
                        .map((head) => head.left),
                    )
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-label={
                          bar.symbol
                            ? caption
                              ? t('playBarChordCaption', {
                                  n: firstBar + i,
                                  symbol: bar.symbol,
                                  caption: printedSymbol(caption),
                                })
                              : t('playBarChord', { n: firstBar + i, symbol: bar.symbol })
                            : t('playBar', { n: firstBar + i })
                        }
                        aria-pressed={playback.playing === id}
                        onClick={() => play(id, bar.from, bar.to, barShown?.(i))}
                        className={cn(
                          "absolute z-20 flex items-start rounded-control px-1 transition-colors duration-quick ease-out hover:text-link hover:duration-0 aria-pressed:text-link pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:top-[calc(100%-44px/var(--fit,1))] pointer-coarse:before:bottom-0 pointer-coarse:before:content-['']",
                          bar.symbol
                            ? 'font-score text-sm font-semibold text-foreground'
                            : 'text-xs font-semibold text-muted-foreground tabular-nums',
                        )}
                        style={{
                          left: measure.x,
                          width: measure.width,
                          top: bandTop,
                          height: band,
                        }}
                      >
                        {bar.symbol && Number.isFinite(chordLeft) ? (
                          <span
                            className="shrink-[9999]"
                            style={{ flexBasis: Math.max(0, chordLeft - measure.x - BAND_INSET) }}
                          />
                        ) : null}
                        <span>
                          {bar.symbol ?? firstBar + i}
                          {bar.symbol && caption ? (
                            <span className="ml-1 font-sans text-xs font-medium text-muted-foreground">
                              {printedSymbol(caption)}
                            </span>
                          ) : null}
                        </span>
                      </button>
                    )
                  })
                : null}
              {onsets.map((column) => {
                const id = `note:${column.tick}`
                const next = ticks[ticks.indexOf(column.tick) + 1]
                const box = headsBox(
                  (layout.heads ?? []).filter((head) => head.tick === column.tick),
                )
                return (
                  <button
                    key={id}
                    type="button"
                    {...NOTE_STOP_HOOK.on(column.tick)}
                    {...OWN_TIP_HOOK.on()}
                    tabIndex={(stop ?? onsets[0]?.tick) === column.tick ? 0 : -1}
                    onKeyDown={step}
                    onFocus={() => setStop(column.tick)}
                    aria-label={t('playNotes', { notes: namesAt(music, column.tick, spell) })}
                    aria-pressed={playback.playing === id}
                    onClick={() => play(id, column.tick, next ?? Number.POSITIVE_INFINITY)}
                    onPointerEnter={(event) => {
                      if (event.pointerType === 'mouse') setOver(column.tick)
                    }}
                    onPointerLeave={() => setOver(null)}
                    className="group absolute z-20 focus-visible:outline-none"
                    style={{
                      left: column.left,
                      width: column.width,
                      top: lines.top - REACH,
                      height: lines.bottom - lines.top + 2 * REACH,
                    }}
                  >
                    {box ? (
                      <span
                        aria-hidden
                        className="pointer-events-none absolute rounded-inner group-focus-visible:outline-2 group-focus-visible:outline-offset-4 group-focus-visible:outline-(--focus-ring)"
                        style={{
                          left: box.left - column.left,
                          top: box.top - (lines.top - REACH),
                          width: box.right - box.left,
                          height: box.bottom - box.top,
                        }}
                      />
                    ) : null}
                  </button>
                )
              })}
            </>
          )
        }}
      </LazyScoreView>
    </div>
  )
}
