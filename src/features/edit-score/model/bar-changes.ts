import {
  tempoChangeTick,
  type Key,
  type MidBarline,
  type TempoChange,
  type TempoFlag,
  type TempoFlags,
  type TempoUnit,
  type TempoWord,
  type Tick,
} from '@piano/music'
import { barAt, barKey, barsOf, keyText, type Draft, type DraftBar } from '@/entities/piece'
import { noteRows } from './chord-note'
import { notesOf } from './notes'

const withoutKeyChange = ({ keyChange: _was, ...bar }: DraftBar): DraftBar => bar

const withoutTempoChanges = ({ tempoChanges: _was, ...bar }: DraftBar): DraftBar => bar

const withoutMidBarlines = ({ midBarlines: _was, ...bar }: DraftBar): DraftBar => bar

function withBar(draft: Draft, change: (bar: DraftBar, index: number) => DraftBar): Draft {
  let at = 0
  return {
    ...draft,
    sections: draft.sections.map((section) => ({
      ...section,
      systems: section.systems.map((system) => system.map((bar) => change(bar, at++))),
    })),
  }
}

export function setBarKey(draft: Draft, index: number, key: Key): Draft {
  const placed = barsOf(draft)
  if (!placed[index]) return draft
  const now = keyText(key)
  if (keyText(barKey(draft, index)) === now) return draft
  const before = index === 0 ? now : keyText(barKey(draft, index - 1))
  const next = placed.find(({ bar, index: at }) => at > index && bar.keyChange)
  return withBar(index === 0 ? { ...draft, key } : draft, (bar, at) => {
    if (at === index) return now === before ? withoutKeyChange(bar) : { ...bar, keyChange: key }
    if (at === next?.index && bar.keyChange && keyText(bar.keyChange) === now)
      return withoutKeyChange(bar)
    return bar
  })
}

export function midBarlineAt(draft: Draft, tick: Tick): MidBarline | undefined {
  const { start, bar } = barAt(draft, tick)
  return bar.midBarlines?.find(({ at }) => at === tick - start)
}

export function midBarlineRefused(draft: Draft, tick: Tick): 'barStart' | 'heldAcross' | null {
  if (tick <= barAt(draft, tick).start) return 'barStart'
  const open = noteRows(draft).some((row) =>
    notesOf(draft, row).every((n) => n.startTick >= tick || n.startTick + n.durationTicks <= tick),
  )
  return open ? null : 'heldAcross'
}

export function toggleMidBarline(
  draft: Draft,
  tick: Tick,
  barline: MidBarline['barline'],
  turnsOn = midBarlineAt(draft, tick)?.barline !== barline,
): Draft {
  if (turnsOn && midBarlineRefused(draft, tick)) return draft
  const { index, start } = barAt(draft, tick)
  const at = tick - start
  return withBar(draft, (bar, here) => {
    if (here !== index) return bar
    const kept = (bar.midBarlines ?? []).filter((line) => line.at !== at)
    const midBarlines = (turnsOn ? [...kept, { at, barline }] : kept).toSorted(
      (a, b) => a.at - b.at,
    )
    return midBarlines.length > 0 ? { ...bar, midBarlines } : withoutMidBarlines(bar)
  })
}

export interface TempoAsked {
  readonly tempo: number
  readonly unit?: TempoUnit | undefined
  readonly text?: string | undefined
  readonly word?: TempoWord | undefined
  readonly to?: number | undefined
  readonly flags?: TempoFlags | undefined
}

export function tempoChangeAt(draft: Draft, tick: Tick): TempoChange | undefined {
  const { start, bar } = barAt(draft, tick)
  return bar.tempoChanges?.find((change) => tempoChangeTick(change) === tick - start)
}

function withTempoAt(
  draft: Draft,
  tick: Tick,
  change: (was: TempoChange | undefined, at: Tick) => TempoChange | null,
): Draft {
  const { index, start } = barAt(draft, tick)
  const at = tick - start
  if (tick <= 0) return draft
  return withBar(draft, (bar, here) => {
    if (here !== index) return bar
    const was = bar.tempoChanges?.find((each) => tempoChangeTick(each) === at)
    const next = change(was, at)
    const kept = (bar.tempoChanges ?? []).filter((each) => tempoChangeTick(each) !== at)
    const tempoChanges = (next ? [...kept, next] : kept).toSorted(
      (a, b) => tempoChangeTick(a) - tempoChangeTick(b),
    )
    return tempoChanges.length > 0 ? { ...bar, tempoChanges } : withoutTempoChanges(bar)
  })
}

const flagsKept = (
  { approx, bracketed, wordOnly, hidden }: TempoFlags,
  worded: boolean,
): TempoFlags => ({
  ...(approx ? { approx } : {}),
  ...(bracketed ? { bracketed } : {}),
  ...(wordOnly && worded ? { wordOnly } : {}),
  ...(hidden ? { hidden } : {}),
})

export const setTempoAt = (draft: Draft, tick: Tick, asked: TempoAsked | null): Draft =>
  withTempoAt(draft, tick, (was, at) =>
    asked === null
      ? null
      : {
          tempo: asked.tempo,
          ...(at > 0 ? { at } : {}),
          ...(asked.unit ? { unit: asked.unit } : {}),
          ...(asked.text ? { text: asked.text } : {}),
          ...(asked.word ? { word: asked.word } : {}),
          ...(asked.to && asked.to > asked.tempo ? { to: asked.to } : {}),
          ...flagsKept(asked.flags ?? was ?? {}, Boolean(asked.word || asked.text)),
        },
  )

export const flagTempoAt = (draft: Draft, tick: Tick, flag: TempoFlag): Draft =>
  tempoChangeAt(draft, tick)
    ? withTempoAt(draft, tick, (was) => {
        if (!was) return null
        const { [flag]: on, ...rest } = was
        return on ? rest : { ...rest, [flag]: true }
      })
    : draft
