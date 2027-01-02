import { musicOf, withMusic, type PieceMusic } from './music'
import { musicSplitAt } from './flow-split'
import {
  flowMusicOf,
  flowOf,
  focusFlow,
  MOST_FLOWS,
  musicOfFlows,
  newFlowId,
  songFlows,
  songMusicOf,
  withFlowsListed,
  withMovementPlaces,
} from './flows'
import type { ChartPiece, Flow, FlowId } from './types'

export const focusPiece = (piece: ChartPiece, id: FlowId): ChartPiece =>
  flowOf(piece).id === id || !songFlows(piece).some((flow) => flow.id === id)
    ? piece
    : withMusic(piece, focusFlow(musicOf(piece), id))

export function splitFlow(music: PieceMusic, bar: number): PieceMusic {
  const flows = songFlows(music)
  if (flows.length >= MOST_FLOWS) return music
  const [head, tail, ...more] = musicSplitAt(music, [bar])
  if (!head || !tail || more.length > 0) return music
  const at = flows.findIndex((flow) => flow.id === flowOf(music).id)
  const current = flows[at]
  if (!current) return music
  const added: Flow = { id: newFlowId(), music: flowMusicOf(tail) }
  const next = [
    ...flows.slice(0, at),
    { ...current, music: flowMusicOf(head) },
    added,
    ...flows.slice(at + 1),
  ]
  const placed = [
    [current.id, head],
    [added.id, tail],
  ] as const
  const own = placed.reduce(
    (song, [id, part]) => withMovementPlaces(song, id, part),
    songMusicOf(music),
  )
  const song = withFlowsListed(own, (listed) =>
    listed.flatMap((id) => (id === current.id ? [id, added.id] : [id])),
  )
  return musicOfFlows(song, next, added.id)
}
