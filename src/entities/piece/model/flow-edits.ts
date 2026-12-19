import { musicOf, withMusic, type PieceMusic } from './music'
import { musicSplitAt } from './flow-split'
import {
  flowMusicOf,
  flowOf,
  focusFlow,
  MOST_FLOWS,
  musicOfFlows,
  nextFlowId,
  songFlows,
  songMusicOf,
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
  const added: Flow = { id: nextFlowId(flows), music: flowMusicOf(tail) }
  const next = [
    ...flows.slice(0, at),
    { ...current, music: flowMusicOf(head) },
    added,
    ...flows.slice(at + 1),
  ]
  return musicOfFlows(songMusicOf(music), next, added.id)
}
