import { pitchClassOf } from '@/shared/lib/music'
import { barTicksOf } from './chart'
import { entryById, selectVersion, versionableEntry } from './selectors'
import { pieceKey, isPiece, type ChartPiece, type Entry, type Listing, type Piece } from './types'
import { withMusic, type PieceMusic } from './music'
import { isPersonalSongId, type PersonalSong } from './personal-song'
import type { PiecesState } from './store'

export interface Repertoire {
  entry(id: string): Entry | undefined
  piece(id: string): Piece | undefined
  original(id: string): Entry | undefined
  readonly personalSongs: readonly ChartPiece[]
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
  const { recording, ...piece } = withMusic(original, music)
  return recording && sameTimeline(original, { ...piece, recording })
    ? { ...piece, recording }
    : piece
}

const personalPieces = new WeakMap<PersonalSong, ChartPiece>()
const versions = new WeakMap<PieceMusic, ChartPiece>()

function personalPiece(song: PersonalSong): ChartPiece {
  const known = personalPieces.get(song)
  if (known) return known
  const { author, ...rest } = song
  const piece: ChartPiece = {
    ...rest,
    kind: 'song',
    ...(author ? { credits: [{ role: 'published-by', names: author }] } : {}),
  }
  personalPieces.set(song, piece)
  return piece
}

function playedVersion(original: ChartPiece | Listing, music: PieceMusic): ChartPiece {
  const known = versions.get(music)
  if (known) return known
  const version = versionOf(original, music)
  versions.set(music, version)
  return version
}

export function repertoire({
  versions: learners,
  songs,
}: Pick<PiecesState, 'versions' | 'songs'>): Repertoire {
  const personal = new Map(songs.map((song) => [song.id, personalPiece(song)]))
  const entry = (id: string): Entry | undefined => {
    const yours = isPersonalSongId(id) ? personal.get(id) : undefined
    if (yours) return yours
    const original = versionableEntry(id)
    const music = selectVersion({ versions: learners }, id)
    return original && music ? playedVersion(original, music) : entryById(id)
  }
  return {
    entry,
    piece: (id) => {
      const found = entry(id)
      return found && isPiece(found) ? found : undefined
    },
    original: entryById,
    personalSongs: [...personal.values()],
  }
}
