import { savedMusic } from './flows'
import type { PieceMusic } from './music'
import { musicOfSaved } from './saved-music'
import { barPrints, checkedChanges, changesApplied, changesRenumbered } from './music-changes'
import type { ChartPiece, MusicChanges, MusicPrints, PublishedVersion } from './types'

export const NO_CHANGES: MusicChanges = {}

export const hasChanges = (changes: MusicChanges): boolean => Object.keys(changes).length > 0

export const versionChanges = (source: PieceMusic | undefined, music: PieceMusic): MusicChanges =>
  checkedChanges(source ? savedMusic(source) : {}, savedMusic(music))

export const musicWithChanges = (
  source: PieceMusic | undefined,
  changes: MusicChanges,
): PieceMusic | null => musicOfSaved(changesApplied(source ? savedMusic(source) : {}, changes))

const resolved = new WeakMap<MusicChanges, { source: object; music: PieceMusic | null }>()

export function versionMusic(
  key: object,
  source: () => PieceMusic | undefined,
  changes: MusicChanges,
): PieceMusic | null {
  const known = resolved.get(changes)
  if (known?.source === key) return known.music
  const music = musicWithChanges(source(), changes)
  resolved.set(changes, { source: key, music })
  return music
}

type Published = PieceMusic & Pick<ChartPiece, 'versions'>

function publishedIn(
  piece: Published,
  version: PublishedVersion,
  seen: ReadonlySet<string>,
): PieceMusic | null {
  if (seen.has(version.id)) return null
  const { from } = version
  if (from === undefined) return versionMusic(piece, () => piece, version.changes)
  const source = piece.versions?.find((each) => each.id === from)
  const music = source ? publishedIn(piece, source, new Set([...seen, version.id])) : null
  return music ? versionMusic(music, () => music, version.changes) : null
}

export const publishedMusic = (piece: Published, version: PublishedVersion): PieceMusic | null =>
  publishedIn(piece, version, new Set())

const printed = new WeakMap<PieceMusic, MusicPrints>()

export function musicPrints(music: PieceMusic): MusicPrints {
  const known = printed.get(music)
  if (known) return known
  const prints = barPrints(savedMusic(music))
  printed.set(music, prints)
  return prints
}

export const versionRenumbered = (
  changes: MusicChanges,
  before: PieceMusic,
  after: PieceMusic,
): MusicChanges => changesRenumbered(changes, musicPrints(before), musicPrints(after))
