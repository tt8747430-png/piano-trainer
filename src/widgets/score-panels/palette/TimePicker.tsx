import { MusicPicker, type WrittenTime } from '@piano/ui/music'
import {
  takesMeter,
  timePattern,
  useEditorState,
  useScoreEditorContext,
  useSignatureFrom,
} from '@/features/edit-score'
import { barMeter, barsOf, forcesOf } from '@/entities/piece'
import { barTicks, meterParts, meterSymbol, plainMeter, type Meter, type Tick } from '@piano/music'

const unitTicks = (meter: Meter): Tick => barTicks(meter) / meterParts(meter).count

function pickupBeats(ticks: Tick, meter: Meter): number {
  if (ticks >= barTicks(meter)) return 0
  return Math.max(0, Math.round(ticks / unitTicks(meter)))
}

function useTimeAt() {
  const { actions } = useScoreEditorContext()
  const { from, song } = useSignatureFrom()
  const draft = useEditorState((state) => state.draft)
  const meter = barMeter(draft, from)
  const first = barsOf(draft)[0]?.bar.ticks ?? barTicks(draft.meter)
  const marked = barsOf(draft)
    .slice(0, from + 1)
    .findLast(({ bar }) => bar.meterChange)?.bar.meterChange
  const symbolShown = marked ? marked.symbol !== undefined : draft.timeSymbol === true
  const grouping = forcesOf(draft)[from]?.grouping
  const pattern = timePattern(draft, from)
  const [, ...others] = pattern?.from === from ? pattern.meters.map(plainMeter) : []
  const written: WrittenTime = {
    meter: plainMeter(meter),
    symbol: meterSymbol(meter) !== null && symbolShown,
    ...(grouping ? { grouping } : {}),
    ...(song ? { pickup: pickupBeats(first, draft.meter) } : {}),
    hidden: marked ? marked.hidden === true : draft.timeHidden === true,
    others,
    turns: others.length === 0 || pattern?.turns === true,
  }
  const barred = (each: Meter) => each !== plainMeter(meter) && !takesMeter(draft, from, each)
  const write = (time: WrittenTime) => {
    const pickup = Math.min(time.pickup ?? 0, meterParts(time.meter).count - 1)
    actions.dispatch({
      type: 'time',
      bar: from,
      time: {
        meter: time.meter,
        grouping: time.grouping ?? null,
        ...(meterSymbol(time.meter) !== null ? { timeSymbol: time.symbol } : {}),
        timeHidden: time.hidden,
        ...(time.others?.length ? { others: time.others, turns: time.turns !== false } : {}),
        ...(song
          ? { pickup: pickup === 0 ? barTicks(time.meter) : pickup * unitTicks(time.meter) }
          : {}),
      },
    })
  }
  return { written, barred, write }
}

export function TimePicker() {
  const { written, barred, write } = useTimeAt()
  return (
    <MusicPicker picks="time" look="palette" value={written} onChange={write} barred={barred} />
  )
}
