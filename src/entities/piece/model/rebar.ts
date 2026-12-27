import type { Cue } from '@/shared/lib/notation'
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
  return {
    ...draft,
    ...(draft.players ? { players: draft.players.map((player) => playerAgain(player, bars)) } : {}),
    layouts: everyFormat(draft.layouts, (format) => formatAgain(format, bars)),
  }
}
