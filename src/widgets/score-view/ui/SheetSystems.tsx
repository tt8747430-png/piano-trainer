import { useRef, useMemo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { BarRange } from '@/features/playback'
import type { Performance } from '@/shared/lib/arrangement'
import type { Midi, Tick } from '@/shared/lib/music'
import {
  LANDSCAPE_PHONE,
  PAGE,
  PHONE_UPRIGHT,
  PRINT_SCALE,
  useElementSize,
  useMediaQuery,
} from '@/shared/lib'
import { staffScale, type LayoutFormat, type SheetHeader, staffGapOf } from '@/entities/piece'
import {
  hasCredits,
  LINES_HEAD,
  PageCanvas,
  PageCredits,
  PHONE_PAGE_INSET,
  PHONE_PAGE_MOST,
  PhoneScorePage,
  SheetCredits,
  SheetEndText,
  SheetTitle,
  type VerdictMark,
} from '@/shared/ui'
import {
  systemLead,
  measureWidths,
  type Score,
  type ScoreAnnotation,
  type StaffId,
  type StaffLabels,
} from '@/shared/lib/notation'
import { labelRow, scoreHeight, type Picked } from '@/shared/ui/score'
import { FINGERS, systemFit } from '../model/fit-scale'
import { scoreSystems, type ScoreSystem } from '../model/score-systems'
import { ELSEWHERE, SheetSystem } from './SheetSystem'
import { SYSTEM_GAP, systemGap } from '../model/system-gap'
import { SheetPages } from './SheetPages'
import type { SystemNames } from './use-system-names'

const FULL_WIDTH = 760
const LEAST_SCALE = 0.62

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
  pages,
  title,
  credits,
  layout,
  headings,
  current,
  clock,
  loop,
  washed,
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
  pages: boolean
  title: string
  credits?: SheetHeader | undefined
  layout?: LayoutFormat | undefined
  headings: readonly string[]
  current: number
  clock?: (() => Tick | null) | null | undefined
  loop: BarRange | null
  washed?: readonly number[] | undefined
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
  selected:
    | {
        readonly staff?: StaffId
        readonly from: Tick
        readonly to: Tick
        readonly midi?: Midi | undefined
      }
    | undefined
  playheadShown: boolean
}) {
  const { t } = useTranslation('music')
  const box = useRef<HTMLElement>(null)
  const { width, height } = useElementSize(box)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const upright = useMediaQuery(PHONE_UPRIGHT)
  const phonePage = pages && upright
  const labels = labelRow(chordSymbols && performance.chords.length > 0)
  const gap = staffGapOf(layout, chordSymbols)
  const seen = phonePage ? width - PHONE_PAGE_INSET : width
  const across = Math.min(1, Math.max(LEAST_SCALE, seen / FULL_WIDTH)) * staffScale(layout)
  const scale = phonePage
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
  const inner = phonePage ? seen : pages ? PAGE.width - 2 * margin : width
  const room = inner > 0 ? inner / scale - systemLead(score) : Infinity
  const most = phonePage ? PHONE_PAGE_MOST : undefined
  const systems = useSystems({ score, performance, scale, chordSymbols, staffNames, room, most })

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
        loop={loop}
        washed={washed}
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

  if (phonePage)
    return (
      <section
        ref={box}
        aria-label={t('sheet.label')}
        className="-mx-gutter h-full overflow-y-auto overscroll-contain focus-visible:-outline-offset-3"
      >
        <PhoneScorePage label={t('sheet.page', { n: 1, of: 1 })} foot={credits?.copyright}>
          <div className="flex flex-col" style={{ gap: SYSTEM_GAP }}>
            <div>
              <SheetTitle title={title} place="phone" />
              {hasCredits(credits) ? <PageCredits credits={credits} phone /> : null}
            </div>
            {systems.map(drawSystem)}
            {credits?.endText ? <SheetEndText text={credits.endText} /> : null}
            {after}
          </div>
        </PhoneScorePage>
      </section>
    )

  if (!pages)
    return (
      <section
        ref={box}
        aria-label={t('sheet.label')}
        data-slot="score-lines"
        className="-mx-3 flex h-full scroll-pb-(--float-room) flex-col overflow-x-hidden overflow-y-auto overscroll-contain px-3"
        style={{ gap: SYSTEM_GAP, minHeight: systems.length > 0 ? undefined : '100dvh' }}
      >
        {title || hasCredits(credits) ? (
          <div className={LINES_HEAD}>
            <SheetTitle title={title} place="lines" />
            {hasCredits(credits) ? <SheetCredits credits={credits} /> : null}
          </div>
        ) : null}
        {systems.map(drawSystem)}
        {credits?.endText ? (
          <div className={LINES_HEAD}>
            <SheetEndText text={credits.endText} />
          </div>
        ) : null}
        {after}
        <div aria-hidden className="h-(--float-room) shrink-0" style={{ marginTop: -SYSTEM_GAP }} />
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
          styles={[layout?.styles]}
          system={drawSystem}
        />
        {after}
      </section>
    </PageCanvas>
  )
}
