import type { PieceId } from '@/entities/piece/@x/diagram-inversion'
import type { Inversion } from '@piano/music'

export type ChosenInversions = Readonly<Record<string, Inversion>>

export type PieceInversions = Readonly<Record<PieceId, ChosenInversions>>

const MOST_PIECES = 200
const MOST_CHORDS = 100

const latest = <T>(entries: Iterable<readonly [string, T]>, most: number): Record<string, T> =>
  Object.fromEntries([...entries].slice(-most))

export const latestPieces = (
  pieces: Iterable<readonly [PieceId, ChosenInversions]>,
): PieceInversions =>
  latest(
    [...pieces].map(
      ([pieceId, chosen]) => [pieceId, latest(Object.entries(chosen), MOST_CHORDS)] as const,
    ),
    MOST_PIECES,
  )

export function withChosenInversion(
  pieces: PieceInversions,
  pieceId: PieceId,
  symbol: string,
  inversion: Inversion | null,
): PieceInversions {
  const others = Object.entries(pieces[pieceId] ?? {}).filter(([chord]) => chord !== symbol)
  const chords = inversion === null ? others : [...others, [symbol, inversion] as const]
  const rest = Object.entries(pieces).filter(([other]) => other !== pieceId)
  return latestPieces(
    chords.length === 0 ? rest : [...rest, [pieceId, Object.fromEntries(chords)] as const],
  )
}
