import {
  LEFT_FIGURES,
  playableFigure,
  playablePattern,
  RIGHT_FIGURES,
  type PatternBook,
} from '@/entities/pattern'
import { choosableChordSize, isDegreePiece, pieceFit, pieceKey, type Piece } from '@/entities/piece'
import { ownChoice, type PracticeChoice, type SongVersion } from '@/features/practice'
import { transposedKey } from '@/shared/lib/music'
import type { SetupChange, SetupParams } from '@/widgets/player-setup'
import type { PracticeView } from '@/widgets/practice-player'
import { ownLeftOut } from './own-left-out'

/** The rail's panels on a laptop (R74, PlayerDesk): Versions open at first, so the URL says the others. */
export const PLAYER_PANELS = ['versions', 'view', 'audio', 'none'] as const
export type PlayerPanel = (typeof PLAYER_PANELS)[number]

/** A piece's own choices as the Player's URL holds them: its Setup's, and its version (R29 B8). */
type PieceParams = SetupParams & { readonly version?: SongVersion }

/**
 * The Player's URL: how it goes, and the piece's own choices, Simplify on or off (ADR
 * 0105); and the bar as printed its cursor opens on, the editor's caret's where Practise came from
 * it (ADR 0115).
 */
export type PlayerSearch = PracticeView &
  SetupParams & {
    /** The version played (R29 B8): as written, Simplified or Easy. */
    readonly version: SongVersion
    /** The app's own song played, not the learner's version of it (R29 B8, the Version sheet). */
    readonly app?: boolean
    /** The learner's own version open (R74, VERPANEL): its id, its choices written beside it. */
    readonly ver?: string
    readonly bar?: number
    /** Which tracks play and show (A35): `u1s0,l0s1`, all on where absent (`stavesParam`). */
    readonly staves?: string
    /** The rail's panel on a laptop (R74): Versions where absent. */
    readonly panel?: Exclude<PlayerPanel, 'versions'>
  }

/**
 * The Player's URL read against its piece: what the URL leaves out is the piece's own, and so is a
 * pattern or figure the piece cannot play (one that plays a tune it lacks, or inside the beat of
 * 6/8 or 12/8). The key it is moved to is spelled by its simplest signature, the piece's own as it is
 * written (ADR 0105).
 */
export function resolveChoice(
  piece: Piece,
  search: PieceParams,
  book: PatternBook,
): PracticeChoice {
  const own = ownChoice(piece)
  const fit = pieceFit(piece)
  const key = pieceKey(piece)
  return {
    tonic: search.transpose ? transposedKey(key, search.transpose).tonic : own.tonic,
    pattern: playablePattern(book, search.pattern, own.pattern, fit),
    rh: playableFigure(search.rh, RIGHT_FIGURES, fit),
    lh: playableFigure(search.lh, LEFT_FIGURES, fit),
    inversion: search.inversion ?? null,
    nearest: search.nearest !== false,
    chordSize: choosableChordSize(piece) === null ? null : (search.chordSize ?? null),
    // Its staves always sound as written; the Staves' Play turns each up or down (A35).
    tune: true,
    version: search.version ?? 'original',
    signature: search.tkey !== false,
    chordSymbols: search.tchords !== false,
    clef: search.clef ?? null,
  }
}

/** A Setup change as the URL writes it: a key, pattern or chord size equal to the piece's own is left out. */
export function searchPatch(piece: Piece, change: SetupChange): SetupChange {
  const own = ownChoice(piece)
  const written = ownLeftOut(change, {
    pattern: own.pattern,
    chordSize: isDegreePiece(piece) ? piece.chordSize.default : undefined,
  })
  return 'transpose' in change
    ? { ...written, transpose: change.transpose === 0 ? undefined : change.transpose }
    : written
}
