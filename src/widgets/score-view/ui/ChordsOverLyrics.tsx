import { SongChordList } from '@piano/ui/music'
import type { SheetHeader } from '@/entities/piece'
import { Fragment, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { TEXT_PERCENT, type TextSize } from '@/entities/settings'
import { usePieceInversions } from '@/features/preferences'
import {
  chordSummary,
  diagramChord,
  type BarRange,
  type CellBar,
  type PlayedBeat,
} from '@/features/playback'
import { cn, keepInSight, useScrollMotion } from '@piano/ui/lib'
import type { Performance } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'
import { loopedBars } from '../model/beat-span'
import { footRoom, inSight, systemScroll } from '../model/in-sight'
import { useFollow } from '../model/use-follow'
import { BackToPlayhead } from './BackToPlayhead'
import { lyricLines, shownLines, soundingChip, soundingLine, type Span } from '../model/lyric-lines'
import { foldRepeats } from '../model/repeated-lines'
import { BeatStrip } from './BeatStrip'
import { ScoreHead } from './ScoreHead'
import { LyricRow } from './LyricRow'
import { LYRIC_LINE_HOOK } from '../model/dom-hooks'

function bringLine(
  line: Element,
  box: Element,
  strip: HTMLElement | null,
  behavior: ScrollBehavior,
): void {
  const held = strip?.offsetHeight ?? 0
  const { top, height } = line.getBoundingClientRect()
  const by = systemScroll({
    top: top - box.getBoundingClientRect().top,
    height,
    held,
    room: box.clientHeight - held - footRoom(box),
  })
  if (by !== null) box.scrollTo({ top: Math.max(0, box.scrollTop + by), behavior })
}

export function ChordsOverLyrics({
  title,
  credits,
  performance,
  headings,
  bars,
  beat,
  written,
  loop,
  strip: stripShown,
  pinned,
  textSize,
  playing,
  onGo,
  onLoop,
  sectionName,
  onSymbol,
}: {
  title: string
  credits?: SheetHeader | undefined
  performance: Performance
  headings: readonly string[]
  bars: readonly CellBar[]
  beat: PlayedBeat
  written: Span
  loop: BarRange | null
  strip: boolean
  pinned: boolean
  textSize: TextSize
  playing: boolean
  onGo: (at: Tick) => void
  onLoop: (loop: BarRange) => void
  sectionName?: ((section: number) => ReactNode) | undefined
  onSymbol: (symbol: string) => void
}) {
  const { t } = useTranslation('player')
  const lines = useMemo(() => foldRepeats(performance, lyricLines(performance)), [performance])
  const shown = useMemo(() => shownLines(lines), [lines])
  const chosen = usePieceInversions()?.chosen
  const summary = useMemo(() => chordSummary(performance, chosen), [performance, chosen])
  const playingLine = soundingLine(lines, written)
  const chip = soundingChip(lines, written)
  const soundingChord = chip ? lines[chip.line]?.segments[chip.segment]?.chord : null
  const sounding =
    soundingChord === null || soundingChord === undefined
      ? null
      : (performance.chords[soundingChord]?.symbol ?? null)
  const diagramOf = (chord: number) => diagramChord(performance, chord, chosen)
  const looped = loopedBars(performance, loop)
  const scroller = useRef<HTMLElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const kept = useRef<string | null>(null)
  const motion = useScrollMotion()
  const follow = useFollow(scroller, playing)
  const { following, returns } = follow
  useEffect(() => {
    const box = scroller.current
    const line = box?.querySelector(LYRIC_LINE_HOOK.is(playingLine))
    const place = `${playingLine}:${returns}`
    if (!box || !line || !following || kept.current === place) return
    const opening = kept.current === null
    kept.current = place
    if (opening && inSight(line, box)) return
    bringLine(line, box, strip.current, motion)
  }, [playingLine, motion, following, returns])
  useEffect(() => {
    const box = scroller.current
    const line = box?.querySelector(LYRIC_LINE_HOOK.is(playingLine))
    if (!box || !line || !following) return
    return keepInSight(line, () => {
      if (!inSight(line, box)) bringLine(line, box, strip.current, motion)
    })
  }, [playingLine, following, motion])
  return (
    <section
      ref={scroller}
      aria-label={t('views.lyrics')}
      className="-mx-gutter flex h-full scroll-pb-(--float-room) flex-col gap-4 overflow-y-auto overscroll-contain px-gutter text-base *:shrink-0 sm:text-lg landscape-phone:mx-0 landscape-phone:px-0"
    >
      <ScoreHead place="lines" title={title} credits={credits} />
      {stripShown || pinned ? (
        <div
          ref={strip}
          className="sticky top-0 z-score-zone -mx-gutter bg-background py-2 landscape-phone:[--gutter:0px]"
        >
          {stripShown ? (
            <BeatStrip
              performance={performance}
              bars={bars}
              beat={beat}
              loop={loop}
              onBeat={onGo}
              onLoop={onLoop}
            />
          ) : null}
          {pinned ? (
            <div className={cn('px-gutter', stripShown && 'mt-3')}>
              <div className="page-column">
                <SongChordList
                  look="strip"
                  chords={summary}
                  sounding={sounding}
                  onChord={onSymbol}
                />
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
      <div className="page-column flex flex-col" style={{ fontSize: `${TEXT_PERCENT[textSize]}%` }}>
        {shown.map(({ line, index, starts }) => {
          const heading = headings[line.section]
          return (
            <Fragment key={index}>
              {starts && heading ? (
                <h2 className="pt-[1.6667em] pb-[0.3333em] text-[0.75em] font-semibold text-muted-foreground first:pt-[1em]">
                  {sectionName?.(line.section) ?? heading}
                </h2>
              ) : null}
              <LyricRow
                line={line}
                index={index}
                performance={performance}
                playing={index === playingLine}
                sounding={chip?.line === index ? chip.segment : null}
                looped={line.bars.some((each) => looped.has(each))}
                diagramOf={diagramOf}
                onGo={onGo}
              />
            </Fragment>
          )
        })}
      </div>
      <div aria-hidden className="h-(--float-room) shrink-0" />
      <BackToPlayhead follow={follow} />
    </section>
  )
}
