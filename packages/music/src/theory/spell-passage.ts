import { spellChord, type Chord } from './chord'
import { intervalBetween } from './interval'
import type { Key } from './key'
import {
  isAccidental,
  LETTERS,
  naturalPitch,
  note,
  pitchClassOf,
  sameNote,
  type SpelledNote,
} from './note'
import { pitchClass, type Midi, type PitchClass } from './pitch'
import { keyScale, keyTones, spellInKey, spellScale } from './scale'

export interface PassageNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly at: number
  readonly until: number
  readonly bar: number
  readonly line: string
  readonly key: Key
  readonly chord?: Chord | undefined
  readonly fixed?: boolean
  readonly tied?: boolean
}

interface Placed {
  readonly source: PassageNote
  readonly pc: PitchClass
  readonly settled: boolean
  readonly preferred: SpelledNote
  spelled: SpelledNote
}

type Lead = -1 | 0 | 1

interface Surroundings {
  readonly leaving: Lead
  readonly arriving: Lead
  readonly beside: readonly Placed[]
  readonly held: readonly Placed[]
  readonly sameInBar: readonly Placed[]
}

const COST = {
  struckInChord: 8,
  struckAcrossLines: 2,
  againstKey: 4,
  againstLeaving: 4,
  againstArriving: 2,
  oddLeap: 2,
  overHeld: 2,
  twoWaysInBar: 2,
  notPreferred: 1,
} as const

const MOST_ROUNDS = 4

const PLAIN_STEPS: readonly (readonly number[])[] = [
  [0],
  [1],
  [1],
  [2],
  [2],
  [3],
  [3, 4],
  [4],
  [5],
  [5],
  [6],
  [6],
]

function isOdd(a: Placed, aNote: SpelledNote, b: Placed, bNote: SpelledNote): boolean {
  const { steps, semitones } =
    a.source.midi <= b.source.midi ? intervalBetween(aNote, bNote) : intervalBetween(bNote, aNote)
  return !PLAIN_STEPS[semitones]?.includes(steps)
}

const chordTone = (chord: Chord, pc: PitchClass): SpelledNote | undefined =>
  [
    ...spellChord(chord.root, chord.quality).map((tone) => tone.note),
    ...(chord.bass ? [chord.bass] : []),
    ...(chord.bass && chord.bassQuality !== undefined
      ? spellChord(chord.bass, chord.bassQuality).map((tone) => tone.note)
      : []),
  ].find((each) => pitchClassOf(each) === pc)

const scaleNote = (key: Key, pc: PitchClass): SpelledNote | undefined =>
  spellScale(key.tonic, keyScale(key)).find((tone) => tone.pitchClass === pc)?.note

const isKeyTone = (key: Key, pc: PitchClass): boolean =>
  keyTones(key).some((tone) => tone.pitchClass === pc)

function plainSpellings(pc: PitchClass): SpelledNote[] {
  return LETTERS.flatMap((letter) => {
    const above = pitchClass(pc - naturalPitch(letter))
    const accidental = above > 6 ? above - 12 : above
    return Math.abs(accidental) <= 1 && isAccidental(accidental) ? [note(letter, accidental)] : []
  })
}

function placed(source: PassageNote): Placed {
  const pc = pitchClass(source.midi)
  const settled = source.fixed
    ? source.spelled
    : ((source.chord && chordTone(source.chord, pc)) ?? scaleNote(source.key, pc))
  const preferred = settled ?? spellInKey(pc, source.key)
  return { source, pc, settled: settled !== undefined, preferred, spelled: preferred }
}

const choicesFor = ({ pc, preferred }: Placed): SpelledNote[] => [
  preferred,
  ...plainSpellings(pc).filter((each) => !sameNote(each, preferred)),
]

function grouped<Id>(notes: readonly Placed[], idOf: (each: Placed) => Id): Map<Id, Placed[]> {
  const groups = new Map<Id, Placed[]>()
  for (const each of notes) {
    const group = groups.get(idOf(each))
    if (group) group.push(each)
    else groups.set(idOf(each), [each])
  }
  return groups
}

const onsetsOf = (notes: readonly Placed[]): Placed[][] =>
  [...grouped(notes, (each) => each.source.at)].sort(([a], [b]) => a - b).map(([, group]) => group)

const holds = (group: readonly Placed[] | undefined, key: number): boolean =>
  group?.some((each) => each.source.midi === key) ?? false

function pastRepeats(line: readonly Placed[][], from: number, by: -1 | 1, key: Midi): Placed[] {
  let at = from + by
  while (holds(line[at], key)) at += by
  return line[at] ?? []
}

function semitoneTo(group: readonly Placed[], key: Midi): Lead {
  const above = holds(group, key + 1)
  return above === holds(group, key - 1) ? 0 : above ? 1 : -1
}

const nearest = (group: readonly Placed[], key: Midi): Placed[] => {
  const distance = (each: Placed) => Math.abs(each.source.midi - key)
  const [first, ...rest] = group
  return first
    ? [rest.reduce((near, each) => (distance(each) < distance(near) ? each : near), first)]
    : []
}

const isSemitone = (a: Placed, b: Placed): boolean => Math.abs(a.source.midi - b.source.midi) === 1

function surroundingsOf(notes: readonly Placed[]): ReadonlyMap<Placed, Surroundings> {
  const bars = grouped(notes, (each) => each.source.bar)
  const around = new Map<Placed, Surroundings>()
  for (const line of grouped(notes, (each) => each.source.line).values()) {
    const onsets = onsetsOf(line)
    onsets.forEach((group, index) => {
      for (const each of group) {
        if (each.settled) continue
        const { midi: key, at, until, bar } = each.source
        const before = pastRepeats(onsets, index, -1, key)
        const after = pastRepeats(onsets, index, 1, key)
        const cameUp = semitoneTo(before, key)
        const inBar = bars.get(bar) ?? []
        around.set(each, {
          leaving: semitoneTo(after, key),
          arriving: cameUp === 0 ? 0 : cameUp === 1 ? -1 : 1,
          beside: [...nearest(before, key), ...nearest(after, key)].filter(
            (near) => !isSemitone(near, each),
          ),
          held: inBar.filter(
            ({ source }) => source.at !== at && source.at < until && at < source.until,
          ),
          sameInBar: inBar.filter((other) => other.pc === each.pc && other.source.at !== at),
        })
      }
    })
  }
  return around
}

function turnOf(spelled: SpelledNote, key: Key): Lead {
  const own =
    spellScale(key.tonic, keyScale(key)).find((tone) => tone.note.letter === spelled.letter)?.note
      .accidental ?? 0
  return spelled.accidental > own ? 1 : spelled.accidental < own ? -1 : 0
}

function lineCost(each: Placed, spelled: SpelledNote, around: Surroundings): number {
  const { key } = each.source
  const odd = (others: readonly Placed[]) =>
    new Set(
      others.filter((other) => isOdd(each, spelled, other, other.spelled)).map((other) => other.pc),
    ).size
  const changed = sameNote(spelled, each.preferred) ? 0 : 1
  const against = (lead: Lead) => (lead !== 0 && turnOf(spelled, key) !== lead ? 1 : 0)
  const direction = isKeyTone(key, each.pc)
    ? changed * COST.againstKey
    : around.leaving === 0
      ? against(around.arriving) * COST.againstArriving
      : against(around.leaving) * COST.againstLeaving
  const twoWays = around.sameInBar.some((other) => !sameNote(other.spelled, spelled)) ? 1 : 0
  return (
    direction +
    odd(around.beside) * COST.oddLeap +
    odd(around.held) * COST.overHeld +
    twoWays * COST.twoWaysInBar +
    changed * COST.notPreferred
  )
}

type Choice = ReadonlyMap<PitchClass, SpelledNote>

const choicesOf = (free: readonly Placed[]): Choice[] =>
  [...new Map(free.map((each) => [each.pc, each])).values()].reduce<Choice[]>(
    (choices, each) =>
      choices.flatMap((choice) =>
        choicesFor(each).map((spelled) => new Map([...choice, [each.pc, spelled]])),
      ),
    [new Map()],
  )

function struckCost(group: readonly Placed[], spelledOf: (each: Placed) => SpelledNote): number {
  const costs = new Map<string, number>()
  group.forEach((each, index) => {
    for (const other of group.slice(index + 1)) {
      if (each.settled && other.settled) continue
      if (!isOdd(each, spelledOf(each), other, spelledOf(other))) continue
      const pair = [each.pc, other.pc].sort((a, b) => a - b).join(' ')
      const cost =
        each.source.line === other.source.line ? COST.struckInChord : COST.struckAcrossLines
      costs.set(pair, Math.max(costs.get(pair) ?? 0, cost))
    }
  })
  return [...costs.values()].reduce((sum, cost) => sum + cost, 0)
}

function respell(group: readonly Placed[], around: ReadonlyMap<Placed, Surroundings>): boolean {
  const free = group.filter((each) => !each.settled)
  let best: { readonly cost: number; readonly choice: Choice } | undefined
  for (const choice of choicesOf(free)) {
    const spelledOf = (each: Placed) =>
      each.settled ? each.spelled : (choice.get(each.pc) ?? each.spelled)
    const cost = free.reduce(
      (sum, each) => {
        const near = around.get(each)
        return near ? sum + lineCost(each, spelledOf(each), near) : sum
      },
      struckCost(group, spelledOf),
    )
    if (!best || cost < best.cost) best = { cost, choice }
  }
  let changed = false
  for (const each of free) {
    const spelled = best?.choice.get(each.pc)
    if (!spelled || sameNote(spelled, each.spelled)) continue
    each.spelled = spelled
    changed = true
  }
  return changed
}

function carryTies(notes: readonly Placed[]) {
  for (const line of grouped(notes, (each) => `${each.source.line} ${each.source.midi}`).values()) {
    let last: Placed | undefined
    for (const each of line.sort((a, b) => a.source.at - b.source.at)) {
      if (last && each.source.tied && !each.source.fixed) each.spelled = last.spelled
      last = each
    }
  }
}

export function spellPassage(notes: readonly PassageNote[]): SpelledNote[] {
  const all = notes.map(placed)
  const around = surroundingsOf(all)
  const groups = onsetsOf(all).filter((group) => group.some((each) => !each.settled))
  for (let round = 0; round < MOST_ROUNDS; round += 1) {
    const changed = groups.map((group) => respell(group, around))
    if (!changed.includes(true)) break
  }
  carryTies(all)
  return all.map((each) => each.spelled)
}
