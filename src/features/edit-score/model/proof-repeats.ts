import { passesOf, sameEnding, type BarMarks } from '@piano/music'
import { barsOf, type Draft, type PlacedBar } from '@/entities/piece'
import type { ProofIssue, ProofKind } from './proof-issue'

interface Bracket {
  readonly first: PlacedBar
  readonly last: PlacedBar
}

function bracketSets(bars: readonly PlacedBar[]): Bracket[][] {
  const sets: Bracket[][] = []
  bars.forEach((placed, index) => {
    if (placed.bar.ending === undefined) return
    const before = bars[index - 1]
    const set = before?.bar.ending === undefined ? undefined : sets.at(-1)
    const open = set?.at(-1)
    if (!set || !open) sets.push([{ first: placed, last: placed }])
    else if (sameEnding(before?.bar, placed.bar))
      set[set.length - 1] = { first: open.first, last: placed }
    else set.push({ first: placed, last: placed })
  })
  return sets
}

const leadsBack = ({ last }: Bracket): boolean =>
  last.bar.barline === 'repeat' || last.bar.jump !== undefined

const isWorded = ({ first }: Bracket): boolean => first.bar.endingText !== undefined

function afterGap(set: readonly Bracket[]): Bracket | undefined {
  if (set.some(isWorded)) return undefined
  const passes = new Set(set.flatMap(({ first }) => passesOf(first.bar)))
  const missing = Array.from({ length: Math.max(...passes) }, (_, i) => i + 1).find(
    (pass) => !passes.has(pass),
  )
  return missing === undefined
    ? undefined
    : set.find(({ first }) => passesOf(first.bar).some((pass) => pass > missing))
}

function openBrackets(set: readonly Bracket[]): Bracket[] {
  const final = Math.max(...set.flatMap(({ first }) => passesOf(first.bar)))
  const alone = final === 1 && !set.some(isWorded)
  return set.filter(
    (bracket) =>
      !leadsBack(bracket) && (alone || passesOf(bracket.first.bar).some((pass) => pass < final)),
  )
}

const jumpsTo = (bar: BarMarks, target: 'fine' | 'coda'): boolean =>
  bar.jump?.endsWith(target) ?? false

function jumpKinds(bars: readonly PlacedBar[], { bar, index }: PlacedBar): ProofKind[] {
  const segno = bar.jump?.startsWith('ds') ? bars.findIndex((each) => each.bar.segno) : 0
  const lost = segno < 0 || segno > index
  const again = bars.slice(lost ? 0 : segno)
  const leaves = again.some((each) => each.index <= index && each.bar.toCoda)
  return [
    ...(lost ? ['noSegno' as const] : []),
    ...(jumpsTo(bar, 'fine') && !again.some((each) => each.bar.fine) ? ['noFine' as const] : []),
    ...(jumpsTo(bar, 'coda') && !leaves
      ? [bars.some((each) => each.bar.coda) ? ('noToCoda' as const) : ('noCoda' as const)]
      : []),
  ]
}

export function repeatIssues(draft: Draft): ProofIssue[] {
  const bars = barsOf(draft)
  const issue = (kind: ProofKind, { start }: PlacedBar): ProofIssue => ({
    kind,
    at: start,
    layer: null,
  })
  const sets = bracketSets(bars)
  const open = sets.flatMap(openBrackets)
  const gaps = sets.flatMap((set) => afterGap(set) ?? [])
  const unclosed = bars.filter(({ bar, index }) => {
    if (!bar.repeatStart) return false
    const next = bars.find((each) => each.index > index && each.bar.repeatStart)?.index
    const until = next ?? bars.length
    const passage = bars.slice(index, until)
    return (
      !passage.some((each) => each.bar.barline === 'repeat') &&
      !open.some(({ first }) => first.index >= index && first.index < until)
    )
  })
  const lost = bars.filter(
    ({ bar, index }) => bar.toCoda && !bars.some((each) => each.index > index && each.bar.coda),
  )
  return [
    ...unclosed.map((each) => issue('noRepeatEnd', each)),
    ...lost.map((each) => issue('noCoda', each)),
    ...bars.flatMap((each) => jumpKinds(bars, each).map((kind) => issue(kind, each))),
    ...gaps.map(({ first }) => issue('endingNumber', first)),
    ...open.map(({ first }) => issue('endingRepeat', first)),
  ]
}
