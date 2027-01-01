import { figureBook, playableFigure, playablePattern, type Patterns } from '@/entities/pattern'
import {
  choosableChordSize,
  harmoniesOf,
  isDegreePiece,
  pieceFit,
  pieceKey,
  type Piece,
  ownChoice,
  type FlowId,
  type LayoutRef,
  type PlayerId,
  type PracticeChoice,
  type SongVersion,
} from '@/entities/piece'
import { noteFromParam, transposedKey, type Hands, type Key, type SpelledNote } from '@piano/music'
import type { SetupChange, SetupParams } from '@/widgets/player-setup'
import type { PracticeView } from '@/widgets/player'
import type { FromMemory } from './from-memory'
import type { LoopGrowth } from './growing-loop'
import { ownLeftOut } from './own-left-out'
export type PlayerPanel = 'versions' | 'view' | 'audio' | 'none'

interface PieceParams extends SetupParams {
  readonly version?: SongVersion
  readonly harmony?: string
}

export interface PlayerSearch extends PracticeView, SetupParams {
  readonly version: SongVersion
  readonly harmony?: string
  readonly app?: boolean
  readonly ver?: string
  readonly bar?: number
  readonly memory?: FromMemory
  readonly growth?: LoopGrowth
  readonly turns?: Hands
  readonly through?: boolean
  readonly staves?: string
  readonly panel?: Exclude<PlayerPanel, 'versions'>
  readonly layout?: LayoutRef
  readonly beside?: LayoutRef
  readonly part?: PlayerId
  readonly flow?: FlowId
}

const transposedTo = (key: Key, { transpose = 0, tonic }: PieceParams): SpelledNote | undefined =>
  transpose !== 0 || tonic
    ? transposedKey(key, transpose, tonic && noteFromParam(tonic)).tonic
    : undefined

export function resolveChoice(
  piece: Piece,
  search: PieceParams,
  patterns: Patterns,
): PracticeChoice {
  const own = ownChoice(piece)
  const fit = pieceFit(piece)
  const key = pieceKey(piece)
  return {
    tonic: transposedTo(key, search) ?? own.tonic,
    pattern: playablePattern(patterns, search.pattern, own.pattern, fit),
    rh: playableFigure(search.rh, figureBook().rh, fit),
    lh: playableFigure(search.lh, figureBook().lh, fit),
    inversion: search.inversion ?? null,
    nearest: search.nearest !== false,
    chordSize: choosableChordSize(piece) === null ? null : (search.chordSize ?? null),
    tune: true,
    version: search.version ?? 'original',
    harmony: harmoniesOf(piece).some((each) => each.id === search.harmony)
      ? (search.harmony ?? null)
      : null,
    signature: search.tkey !== false,
    chordSymbols: search.tchords !== false,
    clef: search.clef ?? null,
  }
}

export function searchPatch(piece: Piece, change: SetupChange): SetupChange {
  const own = ownChoice(piece)
  const written = ownLeftOut(change, {
    pattern: own.pattern,
    chordSize: isDegreePiece(piece) ? piece.chordSize.default : undefined,
  })
  return 'transpose' in change
    ? {
        ...written,
        transpose: change.transpose === 0 ? undefined : change.transpose,
        tonic: change.tonic,
      }
    : written
}
