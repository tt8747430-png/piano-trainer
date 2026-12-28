import type { PartOffsets, Tick } from '@piano/music'
import { LABEL, type Cue, type Moves } from '@piano/music/notation'
import type { Draft } from './draft'
import { everyFormat } from './every-format'
import type { LayoutFormat } from './piece-layout'
import type { Divisi, DivisiChange, Player } from './types'

export type BarsHeld = readonly (readonly number[])[]

function cueAgain(cue: Cue, bars: BarsHeld): Cue[] {
  const cued = bars.map((held) =>
    held.length === 0 ? null : held.some((bar) => bar >= cue.first && bar <= cue.last),
  )
  const runs: Cue[] = []
  for (const [at, inside] of cued.entries()) {
    if (!inside) continue
    const run = runs.at(-1)
    if (run && cued.slice(run.last + 1, at).every((between) => between === null))
      runs[runs.length - 1] = { ...run, last: at }
    else runs.push({ ...cue, first: at, last: at })
  }
  return runs
}

type Counted = 'bar' | 'section' | 'tick'

const COUNTED = /^([a-z]+\d*)@(\d+)$/

function countedBy(ref: string): { name: string; by: Counted; at: number } | null {
  const [, name, at] = COUNTED.exec(ref) ?? []
  if (name === undefined || name === 'verse') return null
  return { name, by: name === 'bar' || name === 'section' ? name : 'tick', at: Number(at) }
}

function movesAgain(
  moves: Moves,
  by: Counted,
  places: (at: number, parts: PartOffsets) => readonly (readonly [number, PartOffsets])[],
): Moves {
  const again: Record<string, PartOffsets> = {}
  for (const [ref, parts] of Object.entries(moves)) {
    const counted = countedBy(ref)
    if (counted?.by !== by) again[ref] = parts
    else
      for (const [at, kept] of places(counted.at, parts)) {
        const next = `${counted.name}@${at}`
        again[next] = { ...again[next], ...kept }
      }
  }
  return again
}

function withMoves(draft: Draft, change: (moves: Moves) => Moves): Draft {
  const layouts = everyFormat(draft.layouts, ({ moves, ...format }) => {
    const again = moves ? change(moves) : {}
    return Object.keys(again).length > 0 ? { ...format, moves: again } : format
  })
  return { ...draft, layouts }
}

export const retimed = (draft: Draft, ticks: (at: Tick) => readonly Tick[]): Draft =>
  withMoves(draft, (moves) =>
    movesAgain(moves, 'tick', (at, parts) => ticks(at).map((tick) => [tick, parts] as const)),
  )

export const resectioned = (draft: Draft, held: readonly number[]): Draft =>
  withMoves(draft, (moves) =>
    movesAgain(moves, 'section', (at, parts) =>
      held.flatMap((section, i) => (section === at ? [[i, parts] as const] : [])),
    ),
  )

function barMovesAgain(moves: Moves, bars: BarsHeld): Moves {
  return movesAgain(moves, 'bar', (at, parts) =>
    bars.flatMap((held, i) => {
      if (!held.includes(at)) return []
      const { [LABEL]: _label, ...signs } = parts
      return [[i, held[0] === at ? parts : signs] as const]
    }),
  )
}

function formatAgain({ cues, ...format }: LayoutFormat, bars: BarsHeld): LayoutFormat {
  const again = cues?.flatMap((cue) => cueAgain(cue, bars)) ?? []
  return again.length > 0 ? { ...format, cues: again } : format
}

function divisiAgain(divisi: Divisi, bars: BarsHeld): Divisi {
  const partsIn = (bar: number) =>
    divisi.changes.findLast((change) => change.bar <= bar + 1)?.parts ?? 1
  const changes: DivisiChange[] = []
  let parts = 1
  for (const [at, [first]] of bars.entries()) {
    const now = first === undefined ? parts : partsIn(first)
    if (now === parts) continue
    parts = now
    changes.push({ bar: at + 1, parts })
  }
  return { ...divisi, changes: changes.length > 0 ? changes : [{ bar: 1, parts: 1 }] }
}

const playerAgain = (player: Player, bars: BarsHeld): Player => ({
  ...player,
  instruments: player.instruments.map((instrument) =>
    instrument.divisi
      ? { ...instrument, divisi: divisiAgain(instrument.divisi, bars) }
      : instrument,
  ),
})

export function rebarred(draft: Draft, bars: BarsHeld): Draft {
  const moved = withMoves(draft, (moves) => barMovesAgain(moves, bars))
  return {
    ...moved,
    ...(draft.players ? { players: draft.players.map((player) => playerAgain(player, bars)) } : {}),
    layouts: everyFormat(moved.layouts, (format) => formatAgain(format, bars)),
  }
}
