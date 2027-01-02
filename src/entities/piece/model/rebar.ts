import type { PartOffsets, Tick } from '@piano/music'
import { LABEL, type Moves } from '@piano/music/notation'
import type { Draft } from './draft'
import { everyFormat } from './every-format'
import { runsHeld, type BarsHeld } from './extra-staves'
import type { LayoutFormat } from './piece-layout'
import type { Divisi, DivisiChange, Player, SongLayouts } from './types'

export const UNDIVIDED: readonly DivisiChange[] = [{ bar: 1, parts: 1 }]

type Counted = 'bar' | 'section' | 'tick'

const COUNTED = /^([a-z]+\d*)@(\d+)$/

export function countedRef(ref: string): { name: string; by: Counted; at: number } | null {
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
    const counted = countedRef(ref)
    if (counted?.by !== by) again[ref] = parts
    else
      for (const [at, kept] of places(counted.at, parts)) {
        const next = `${counted.name}@${at}`
        again[next] = { ...again[next], ...kept }
      }
  }
  return again
}

const layoutsMoved = (layouts: SongLayouts, change: (moves: Moves) => Moves): SongLayouts =>
  everyFormat(layouts, ({ moves, ...format }) => {
    const again = moves ? change(moves) : {}
    return Object.keys(again).length > 0 ? { ...format, moves: again } : format
  })

const withMoves = (draft: Draft, change: (moves: Moves) => Moves): Draft => ({
  ...draft,
  layouts: layoutsMoved(draft.layouts, change),
})

export function movesCarried(
  draft: Draft,
  refOf: (ref: string, part: string) => string | null,
): Draft {
  let changed = false
  const carried = withMoves(draft, (moves) => {
    const again: Record<string, PartOffsets> = {}
    for (const [ref, parts] of Object.entries(moves))
      for (const [part, offset] of Object.entries(parts)) {
        const to = refOf(ref, part)
        if (to !== ref) changed = true
        if (to !== null) again[to] = { ...again[to], [part]: offset }
      }
    return again
  })
  return changed ? carried : draft
}

const movesTo =
  (by: Counted, places: (at: number) => readonly number[]) =>
  (moves: Moves): Moves =>
    movesAgain(moves, by, (at, parts) => places(at).map((place) => [place, parts] as const))

export const layoutsRetimed = (
  layouts: SongLayouts,
  ticks: (at: Tick) => readonly Tick[],
): SongLayouts => layoutsMoved(layouts, movesTo('tick', ticks))

export const layoutsResectioned = (
  layouts: SongLayouts,
  sections: (at: number) => readonly number[],
): SongLayouts => layoutsMoved(layouts, movesTo('section', sections))

export const retimed = (draft: Draft, ticks: (at: Tick) => readonly Tick[]): Draft => ({
  ...draft,
  layouts: layoutsRetimed(draft.layouts, ticks),
})

export const resectioned = (draft: Draft, held: readonly number[]): Draft => ({
  ...draft,
  layouts: layoutsResectioned(draft.layouts, (at) =>
    held.flatMap((section, i) => (section === at ? [i] : [])),
  ),
})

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
  const again = cues?.flatMap((cue) => runsHeld(cue, bars)) ?? []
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
  return { ...divisi, changes: changes.length > 0 ? changes : UNDIVIDED }
}

export const layoutsRebarred = (layouts: SongLayouts, bars: BarsHeld): SongLayouts =>
  everyFormat(
    layoutsMoved(layouts, (moves) => barMovesAgain(moves, bars)),
    (format) => formatAgain(format, bars),
  )

const playerAgain = (player: Player, bars: BarsHeld): Player => ({
  ...player,
  instruments: player.instruments.map((instrument) =>
    instrument.divisi
      ? { ...instrument, divisi: divisiAgain(instrument.divisi, bars) }
      : instrument,
  ),
})

export const playersRebarred = (players: readonly Player[], bars: BarsHeld): readonly Player[] =>
  players.map((player) => playerAgain(player, bars))

export function rebarred(draft: Draft, bars: BarsHeld): Draft {
  return {
    ...draft,
    staves: draft.staves.map((staff) => {
      if (!staff.extra) return staff
      const runs = staff.extra.bars.flatMap((run) => runsHeld(run, bars))
      return { ...staff, extra: { ...staff.extra, bars: runs } }
    }),
    ...(draft.players ? { players: playersRebarred(draft.players, bars) } : {}),
    layouts: layoutsRebarred(draft.layouts, bars),
  }
}
