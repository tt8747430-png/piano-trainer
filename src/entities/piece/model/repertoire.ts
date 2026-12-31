import { pitchClassOf } from '@piano/music'
import { barTicksOf } from './chart'
import { entryById, selectVersion, versionableEntry } from './selectors'
import type { Songs } from './songs'
import { pieceKey, isPiece, type ChartPiece, type Entry, type Listing, type Piece } from './types'
import { withMusic, type PieceMusic } from './music'
import { withOwnAccompaniment } from './own-accompaniment'
import type { PiecesState } from './store'

export interface Repertoire {
  entry(id: string): Entry | undefined
  piece(id: string): Piece | undefined
  original(id: string): Entry | undefined
  readonly songs: readonly Entry[]
}

function sameTimeline(original: ChartPiece, version: ChartPiece): boolean {
  const [a, b] = [pieceKey(original), pieceKey(version)]
  if (pitchClassOf(a.tonic) !== pitchClassOf(b.tonic) || a.minor !== b.minor) return false
  if (original.meter !== version.meter) return false
  const [before, after] = [barTicksOf(original), barTicksOf(version)]
  return before.length === after.length && before.every((ticks, i) => ticks === after[i])
}

function versionOf(original: ChartPiece | Listing, music: PieceMusic): ChartPiece {
  if (original.kind === 'listing') return withMusic({ ...original, ...music, kind: 'song' }, music)
  const version = withMusic(original, withOwnAccompaniment(original, music))
  if (!version.recordings || sameTimeline(original, version)) return version
  const { recordings: _recordings, defaultRecording: _default, ...piece } = version
  return piece
}

const played = new WeakMap<PieceMusic, ChartPiece>()

function playedVersion(original: ChartPiece | Listing, music: PieceMusic): ChartPiece {
  const known = played.get(music)
  if (known) return known
  const version = versionOf(original, music)
  played.set(music, version)
  return version
}

export function repertoire(songs: Songs, versions: PiecesState['versions']): Repertoire {
  const entry = (id: string): Entry | undefined => {
    const original = versionableEntry(id)
    const music = selectVersion({ versions }, id)
    return original && music ? playedVersion(original, music) : songs.item(id)
  }
  return {
    entry,
    piece: (id) => {
      const found = entry(id)
      return found && isPiece(found) ? found : undefined
    },
    original: entryById,
    songs: songs.items().map((each) => entry(each.id) ?? each),
  }
}
