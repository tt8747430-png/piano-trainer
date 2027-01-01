import { MusicPicker, type WrittenTime } from '@piano/ui/music'
import {
  takesMeter,
  timePattern,
  useEditorState,
  useScoreEditorContext,
  useSignatureFrom,
} from '@/features/edit-score'
import { barMeter, barsOf, forcesOf, meterChangeAt } from '@/entities/piece'
import { barTicks, meterSymbol, plainMeter, type Meter } from '@piano/music'
import { pickupBeats, timeChoice } from './time-choice'

function useTimeAt() {
  const { actions } = useScoreEditorContext()
  const { from, song } = useSignatureFrom()
  const draft = useEditorState((state) => state.draft)
  const meter = barMeter(draft, from)
  const first = barsOf(draft)[0]?.bar.ticks ?? barTicks(draft.meter)
  const marked = meterChangeAt(draft, from)
  const symbolShown = marked ? marked.symbol !== undefined : draft.timeSymbol === true
  const grouping = forcesOf(draft)[from]?.grouping
  const pattern = timePattern(draft, from)
  const [, ...others] = pattern?.from === from ? pattern.meters.map(plainMeter) : []
  const written: WrittenTime = {
    meter: plainMeter(meter),
    symbol: meterSymbol(meter) !== null && symbolShown,
    ...(grouping ? { grouping } : {}),
    ...(song ? { pickup: pickupBeats(first, draft.meter) } : {}),
    hidden: marked ? (marked.hidden ?? false) : draft.timeHidden === true,
    others,
    turns: others.length === 0 || pattern?.turns === true,
  }
  const barred = (each: Meter) => each !== plainMeter(meter) && !takesMeter(draft, from, each)
  const write = (time: WrittenTime) =>
    actions.dispatch({ type: 'time', bar: from, time: timeChoice(written, time) })
  return { written, barred, write }
}

export function TimePicker() {
  const { written, barred, write } = useTimeAt()
  return (
    <MusicPicker picks="time" look="palette" value={written} onChange={write} barred={barred} />
  )
}
