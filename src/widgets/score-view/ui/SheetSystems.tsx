import {
  hasCredits,
  LINES_HEAD,
  PageCanvas,
  PageTurn,
  PHONE_PAGE_INSET,
  PHONE_PAGE_MOST,
  ScorePaper,
  ScoreCredits,
  ScoreTitle,
  type VerdictMark,
} from '@piano/ui/music'
import { useRef, useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'
import {
  LANDSCAPE_PHONE,
  useMediaQuery,
  PAGE,
  PRINT_SCALE,
  useElementSize,
  type SheetLayout,
} from '@piano/ui/lib'
import {
  fullLayout,
  staffScale,
  type LayoutFormat,
  type SheetHeader,
  staffGapOf,
} from '@/entities/piece'
import {
  systemLead,
  measureWidths,
  type Score,
  type ScoreAnnotation,
  type StaffId,
  type StaffLabels,
} from '@piano/music/notation'
import { labelRow, scoreHeight, SPACE_PX, type Picked } from '@piano/ui/score'
import { FINGERS, systemFit, widthScale } from '../model/fit-scale'
import { scoreSystems, type ScoreSystem } from '../model/score-systems'
import { ELSEWHERE, SheetSystem } from './SheetSystem'
import { SYSTEM_GAP, systemGap } from '../model/system-gap'
import { SheetPages } from './SheetPages'
import type { SystemNames } from './use-system-names'

function useSystems({
  score,
  performance,
  scale,
  chordSymbols,
  staffNames,
  room,
  most,
}: {
  readonly score: Score
  readonly performance: Performance
  readonly scale: number
  readonly chordSymbols: boolean
  readonly staffNames: StaffLabels
  readonly room: number
  readonly most: number | undefined
}): readonly ScoreSystem[] {
  const widths = useMemo(
    () => measureWidths(score, scale, chordSymbols, staffNames),
    [score, scale, chordSymbols, staffNames],
  )
  return useMemo(
    () => (Number.isFinite(room) ? scoreSystems(score, performance, { room, widths, most }) : []),
    [score, performance, room, widths, most],
  )
}

export function SheetSystems({
  score,
  performance,
  staves,
  staffNames,
  systemNames,
  view,
  title,
  credits,
  layout,
  headings,
  current,
  clock,
  playing,
  loop,
  washed,
  weak,
  systems: shown,
  fingers,
  names,
  positions,
  chordSymbols,
  tempos,
  muted,
  onJump,
  onPick,
  onLoopChange,
  onChoose,
  selected,
  playheadShown,
  verdicts,
  annotations,
  after,
}: {
  after?: ReactNode
  verdicts: ReadonlyMap<string, VerdictMark> | undefined
  annotations: readonly ScoreAnnotation[] | undefined
  score: Score
  performance: Performance
  staves: readonly StaffId[]
  staffNames: StaffLabels
  systemNames: SystemNames
  view: Exclude<SheetLayout, 'panorama'>
  title: string
  credits?: SheetHeader | undefined
  layout?: LayoutFormat | undefined
  headings: readonly string[]
  current: number
  clock?: (() => Tick | null) | null | undefined
  playing: boolean
  loop: BarRange | null
  washed?: readonly number[] | undefined
  weak?: readonly BarRange[] | undefined
  systems?: number | undefined
  fingers: boolean
  names: boolean
  positions: boolean
  chordSymbols: boolean
  tempos: readonly (number | undefined)[]
  muted: StaffId | undefined
  onJump: (beatGroup: number) => void
  onPick: (picked: Picked) => void
  onLoopChange: (loop: BarRange) => void
  onChoose: (bar: number, extend: boolean) => void
  selected: { readonly from: Tick; readonly to: Tick } | undefined
  playheadShown: boolean
}) {
  const { t } = useTranslation('music')
  const box = useRef<HTMLElement>(null)
  const { width, height } = useElementSize(box)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const pages = view === 'page'
  const reflowed = view === 'reflow'
  const labels = labelRow(chordSymbols && performance.chords.length > 0)
  const gap = staffGapOf(layout, chordSymbols)
  const seen = reflowed ? width - PHONE_PAGE_INSET : width
  const across = widthScale(seen) * staffScale(layout)
  const scale = reflowed
    ? across
    : pages
      ? PRINT_SCALE * staffScale(layout)
      : onSide
        ? systemFit({
            room: height - (fingers ? FINGERS : 0),
            natural: scoreHeight(score, staves, gap),
            labels,
            most: across,
          })
        : across
  const margin = pages ? PAGE.margin : 0
  const inner = reflowed ? seen : pages ? PAGE.width - 2 * margin : width
  const room = inner > 0 ? inner / scale - systemLead(score) : Infinity
  const most = reflowed ? PHONE_PAGE_MOST : undefined
  const systems = useSystems({
    score,
    performance,
    scale,
    chordSymbols,
    staffNames,
    room,
    most,
  }).slice(0, shown)

  const playingBar = performance.beatGroups[current]?.bar
  const onLine = (each: ScoreSystem) =>
    playingBar !== undefined &&
    playingBar >= each.first &&
    playingBar < each.first + each.score.measures.length
  const drawSystem = (each: ScoreSystem) => {
    const here = onLine(each)
    return (
      <SheetSystem
        key={each.first}
        system={each}
        labels={labels}
        height={scoreHeight(each.score, staves, gap) * scale}
        scale={scale}
        fingers={fingers}
        names={names}
        muted={muted}
        staves={staves}
        staffNames={each.first === 0 ? systemNames.first : systemNames.later}
        fill={inner > 0 ? inner : undefined}
        gap={gap}
        selected={selected}
        performance={performance}
        headings={headings}
        positions={positions}
        chordSymbols={chordSymbols}
        tempos={tempos}
        current={here ? current : ELSEWHERE}
        clock={here ? clock : null}
        playing={here && playing}
        loop={loop}
        washed={washed}
        weak={weak}
        playheadShown={playheadShown}
        verdicts={verdicts}
        annotations={annotations}
        onJump={onJump}
        onPick={onPick}
        onLoopChange={onLoopChange}
        onChoose={onChoose}
      />
    )
  }

  if (reflowed)
    return (
      <section
        ref={box}
        aria-label={t('sheet.label')}
        className="-mx-gutter h-full overflow-y-auto overscroll-contain focus-visible:-outline-offset-3"
      >
        <PageTurn view={box}>
          <ScorePaper
            form="phone"
            label={t('sheet.page', { n: 1, of: 1 })}
            foot={credits?.copyright}
          >
            <div className="flex flex-col" style={{ gap: SYSTEM_GAP }}>
              <div>
                <ScoreTitle title={title} credits={credits} place="phone" />
                <ScoreCredits credits={credits} place="phone" />
              </div>
              {systems.map(drawSystem)}
              {credits?.endText ? <ScoreCredits place="end" text={credits.endText} /> : null}
              {after}
            </div>
          </ScorePaper>
        </PageTurn>
      </section>
    )

  if (!pages)
    return (
      <section
        ref={box}
        aria-label={t('sheet.label')}
        data-slot="score-lines"
        className="-mr-4 -ml-3 flex h-full scroll-pb-(--float-room) flex-col overflow-x-hidden overflow-y-auto overscroll-contain pr-4 pl-3"
        style={{
          gap: SYSTEM_GAP,
          minHeight: systems.length > 0 || shown !== undefined ? undefined : '100dvh',
        }}
      >
        <PageTurn view={box}>
          {title || hasCredits(credits) ? (
            <div className={LINES_HEAD}>
              <ScoreTitle title={title} credits={credits} place="lines" />
              <ScoreCredits credits={credits} place="lines" />
            </div>
          ) : null}
          {systems.map(drawSystem)}
          {credits?.endText ? (
            <div className={LINES_HEAD}>
              <ScoreCredits place="end" text={credits.endText} />
            </div>
          ) : null}
          {after}
          <div
            aria-hidden
            className="h-(--float-room) shrink-0"
            style={{ marginTop: -SYSTEM_GAP }}
          />
        </PageTurn>
      </section>
    )

  return (
    <PageCanvas column={PAGE.width}>
      <section aria-label={t('sheet.label')} className="flex flex-col items-center gap-8 p-6">
        <SheetPages
          systems={systems}
          height={(each) => labels + scoreHeight(each.score, staves, gap) * scale}
          title={title}
          credits={credits}
          pages={layout?.pages}
          between={systemGap(layout)}
          dividers={{
            sides: fullLayout(layout).systemDividers,
            space: scale * SPACE_PX,
            braced: staves.length > 1,
          }}
          styles={[layout?.styles]}
          system={drawSystem}
        />
        {after}
      </section>
    </PageCanvas>
  )
}
