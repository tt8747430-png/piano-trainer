import {
  barTicks,
  beatUnit,
  dynamicText,
  fermataOf,
  FORCES,
  isRelativeTempo,
  LEVELS,
  playOrder,
  sameEnding,
  tempoHeldAt,
  tempoMovedTo,
  type NoteMarks,
  type TempoChange,
  type Tick,
} from '@piano/music'
import {
  barsOf,
  forcesOf,
  instrumentStaves,
  isHandLayer,
  keyText,
  layerStaff,
  meterAt,
  playersOf,
  type Draft,
  type DraftNote,
  type NoteLayer,
  type PlacedBar,
} from '@/entities/piece'
import { staffPlace } from '@piano/music/notation'
import { clefAt } from './clefs'
import { inForceChange, sameChange } from './meters'
import { staffNotes, type ProofIssue, type StaffNotes } from './proof-issue'

const NEW_PART = ['double', 'final', 'heavy', 'heavyDouble', 'repeat'] as const

function opensPart({ bar, section }: PlacedBar, before: PlacedBar): boolean {
  const last = before.bar
  return (
    section !== before.section ||
    [bar.repeatStart, bar.rehearsalMark, bar.segno, bar.coda].some(Boolean) ||
    [bar.keyChange, bar.meterChange].some(Boolean) ||
    [last.jump, last.fine, last.toCoda, last.barFermata].some(Boolean) ||
    NEW_PART.some((each) => each === last.barline) ||
    !sameEnding(bar, last)
  )
}

function partStarts(draft: Draft): Tick[] {
  const bars = barsOf(draft)
  return bars.flatMap((placed, index) => {
    const before = bars[index - 1]
    return before && opensPart(placed, before) ? [placed.start] : []
  })
}

const isBetween = (starts: readonly Tick[], from: Tick, to: Tick): boolean =>
  starts.some((start) => start > from && start <= to)

function signatureIssues(draft: Draft): ProofIssue[] {
  const bars = barsOf(draft)
  const forces = forcesOf(draft)
  const order = playOrder(
    bars.map(({ bar }) => bar),
    true,
  )
  const layers = staffNotes(draft).map(([layer]) => layer)
  return bars.flatMap(({ bar, index, start }): ProofIssue[] => {
    if (index === 0 || !(bar.keyChange || bar.meterChange || bar.clefs)) return []
    const comesFrom = [
      index - 1,
      ...order.flatMap((each, at) => (each === index ? (order[at - 1] ?? []) : [])),
    ]
    const { keyChange, meterChange, clefs } = bar
    const sameKey =
      keyChange !== undefined &&
      comesFrom.every((from) => keyText(forces[from]?.key ?? draft.key) === keyText(keyChange))
    const sameTime =
      meterChange !== undefined &&
      !meterChange.hidden &&
      !forces[index]?.timeAnnounced &&
      comesFrom.every(
        (from) =>
          bars[from]?.bar.ticks === barTicks(meterChange.meter) &&
          sameChange(meterChange, inForceChange(draft, from)),
      )
    const sameClefs = layers.filter((layer) => {
      const clef = clefs?.[isHandLayer(layer) ? layer : staffPlace(layer)]
      return clef !== undefined && comesFrom.every((from) => clefAt(draft, from, layer) === clef)
    })
    return [
      ...(sameKey ? [{ kind: 'sameKey' as const, at: start, layer: null }] : []),
      ...(sameTime ? [{ kind: 'sameTime' as const, at: start, layer: null }] : []),
      ...sameClefs.map((layer) => ({ kind: 'sameClef' as const, at: start, layer })),
    ]
  })
}

interface Marked {
  readonly at: Tick
  readonly layer: NoteLayer
  readonly marks: NoteMarks
}

const isOwn = (n: DraftNote): boolean => !n.marks?.cue

const markedOn = (draft: Draft, staves: readonly StaffNotes[]): Marked[] => [
  ...staves.flatMap(([layer, notes]) =>
    notes
      .filter(isOwn)
      .flatMap(({ startTick, marks }) => (marks ? [{ at: startTick, layer, marks }] : [])),
  ),
  ...draft.rests
    .filter((rest) => staves.some(([layer]) => layer === rest.layer))
    .map(({ startTick, layer, marks }) => ({ at: startTick, layer, marks })),
]

const movesTempo = ({
  expression,
  text,
  tempoQualifier,
  tempoEquation,
  articulations,
}: NoteMarks): boolean =>
  isRelativeTempo(expression) ||
  tempoMovedTo(expression) !== undefined ||
  tempoHeldAt(expression) !== undefined ||
  [text, tempoQualifier, tempoEquation, fermataOf(articulations)].some(Boolean)

interface PlacedTempo extends TempoChange {
  readonly at: Tick
}

const tempoStands = (now: PlacedTempo, was: PlacedTempo, unitsMatch: boolean): boolean =>
  unitsMatch &&
  ![now, was].some(({ hidden, wordOnly }) => hidden || wordOnly) &&
  now.tempo === was.tempo &&
  now.to === was.to &&
  now.approx === was.approx &&
  now.bracketed === was.bracketed &&
  ((now.text === undefined && now.word === undefined) ||
    (now.text === was.text && now.word === was.word))

function tempoIssues(draft: Draft): ProofIssue[] {
  const starts = partStarts(draft)
  const moves = markedOn(draft, staffNotes(draft)).filter(({ marks }) => movesTempo(marks))
  const tempos: PlacedTempo[] = [
    {
      tempo: draft.tempo,
      at: 0,
      ...(draft.tempoTo ? { to: draft.tempoTo } : {}),
      ...(draft.tempoUnit ? { unit: draft.tempoUnit } : {}),
      ...(draft.tempoText ? { text: draft.tempoText } : {}),
    },
    ...barsOf(draft)
      .flatMap(({ start, bar }) =>
        (bar.tempoChanges ?? []).map((change) => ({ ...change, at: start + (change.at ?? 0) })),
      )
      .filter(({ at }) => at > 0),
  ]
  const unitOf = ({ unit, at }: PlacedTempo) => unit ?? beatUnit(meterAt(draft, at))
  return tempos.flatMap((now, index) => {
    const was = tempos[index - 1]
    return was &&
      tempoStands(now, was, unitOf(now) === unitOf(was)) &&
      !isBetween(starts, was.at, now.at) &&
      !moves.some(({ at }) => at >= was.at && at <= now.at)
      ? [{ kind: 'sameTempo' as const, at: now.at, layer: null }]
      : []
  })
}

const instrumentsOf = (draft: Draft): StaffNotes[][] => {
  const staves = staffNotes(draft)
  return playersOf(draft)
    .flatMap(({ instruments }) => instruments)
    .map((instrument) =>
      staves.filter(([layer]) => instrumentStaves(instrument).includes(layerStaff(layer))),
    )
}

const isPlainLevel = (marks: NoteMarks): boolean =>
  !marks.dynamicVoice &&
  !marks.hidden?.includes('dynamic') &&
  LEVELS.some((level) => level === dynamicText(marks))

function restsABar(draft: Draft, notes: readonly DraftNote[], from: Tick, to: Tick): boolean {
  const bar = barTicks(meterAt(draft, to))
  let end = from
  for (const n of notes) {
    if (n.startTick > to) break
    if (!isOwn(n) || n.startTick + n.durationTicks <= from) continue
    if (n.startTick - end >= bar) return true
    end = Math.max(end, n.startTick + n.durationTicks)
  }
  return to - end >= bar
}

function repeatedDynamics(
  draft: Draft,
  staves: readonly StaffNotes[],
  marked: readonly Marked[],
  starts: readonly Tick[],
): ProofIssue[] {
  const layers = staves.map(([layer]) => layer)
  const hairpins = draft.spans.filter(
    (span) => span.kind === 'hairpin' && !span.ossia && layers.includes(span.layer),
  )
  const worded = marked.filter(({ marks }) => marks.text ?? marks.expression)
  const renewed = (from: Tick, to: Tick, layer: NoteLayer): boolean =>
    isBetween(starts, from, to) ||
    hairpins.some((span) => span.from < to && span.to > from) ||
    worded.some(({ at }) => at >= from && at <= to) ||
    restsABar(draft, staves.find(([own]) => own === layer)?.[1] ?? [], from, to)
  const dynamics = marked.filter(({ marks }) => marks.dynamic)
  const moments = [...new Set(dynamics.map(({ at }) => at))].sort((a, b) => a - b)
  let level: string | null = null
  let said = new Map<NoteLayer, Tick>()
  return moments.flatMap((at) => {
    const here = dynamics.filter((each) => each.at === at)
    const texts = new Set(here.map(({ marks }) => dynamicText(marks)))
    const [text = null] = texts
    const now = texts.size === 1 && here.every(({ marks }) => isPlainLevel(marks)) ? text : null
    if (now === null || now !== level) said = new Map()
    level = now
    return [...new Set(here.map(({ layer }) => layer))].flatMap((layer) => {
      const last = said.get(layer)
      said.set(layer, at)
      return last === undefined || renewed(last, at, layer)
        ? []
        : [{ kind: 'sameDynamic' as const, at, layer }]
    })
  })
}

function missingDynamic(
  draft: Draft,
  staves: readonly StaffNotes[],
  marked: readonly Marked[],
): ProofIssue[] {
  const dynamics = marked.filter(({ marks }) => marks.dynamic)
  const setsLevel = dynamics.some(({ marks }) => !FORCES.some((force) => force === marks.dynamic))
  const entries = staves.flatMap(([layer, notes]) => {
    const first = notes.find(isOwn)
    return first ? [{ layer, at: first.startTick }] : []
  })
  const first = entries.toSorted((a, b) => a.at - b.at)[0]
  if (!setsLevel || !first) return []
  const bar = barsOf(draft).findLast(({ start }) => start <= first.at)
  const barEnd = bar ? bar.start + bar.bar.ticks : first.at
  const given = dynamics.some(({ at, layer }) =>
    entries.some(
      (entry) => at <= first.at || (entry.layer === layer && at <= entry.at && entry.at < barEnd),
    ),
  )
  return given ? [] : [{ kind: 'noDynamic', at: first.at, layer: first.layer }]
}

function dynamicIssues(draft: Draft): ProofIssue[] {
  const starts = [
    ...partStarts(draft),
    ...barsOf(draft).flatMap(({ start, bar }) => [
      ...(bar.tempoChanges ?? []).map(({ at = 0 }) => start + at),
      ...(bar.midBarlines ?? []).map(({ at }) => start + at),
    ]),
  ]
  return instrumentsOf(draft).flatMap((staves) => {
    const marked = markedOn(draft, staves)
    return [
      ...repeatedDynamics(draft, staves, marked, starts),
      ...missingDynamic(draft, staves, marked),
    ]
  })
}

export const signIssues = (draft: Draft): ProofIssue[] => [
  ...signatureIssues(draft),
  ...tempoIssues(draft),
  ...dynamicIssues(draft),
]
