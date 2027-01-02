import { sameValue } from '@/shared/lib'
import { savedMusic } from './flows'
import type { PieceMusic } from './music'
import { musicOfSaved } from './saved-music'
import { barPrints } from './bar-prints'
import { changesRenumbered } from './changes-renumbered'
import { withSpansStanding } from './standing-spans'
import { checkedChanges, changesApplied, versionBodies, wholeChanges } from './music-changes'
import type { ChartPiece, MusicChanges, MusicPrints, PublishedVersion } from './types'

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

export function versionRenumbered(
  changes: MusicChanges,
  before: PieceMusic,
  after: PieceMusic,
): MusicChanges {
  const [was, now] = [musicPrints(before), musicPrints(after)]
  const moved = sameValue(was, now) ? changes : changesRenumbered(changes, was, savedMusic(after))
  const own = musicWithChanges(before, changes)
  const music = musicWithChanges(after, moved)
  if (!music) return own ? wholeChanges(savedMusic(own)) : moved
  const standing = withSpansStanding(music, own ? [own, after] : [after])
  return standing === music ? moved : versionChanges(after, standing)
}

function spansStanding(changes: MusicChanges, own: unknown, now: unknown): MusicChanges {
  const music = musicOfSaved(changesApplied(now, changes))
  if (!music) return changes
  const sources = [musicOfSaved(own), musicOfSaved(now)].filter((each) => each !== null)
  const standing = withSpansStanding(music, sources)
  return standing === music ? changes : checkedChanges(now, savedMusic(standing))
}

interface Renumbered {
  readonly changes: MusicChanges
  readonly body: Readonly<Record<string, unknown>>
}

export function publishedRenumbered(
  versions: readonly PublishedVersion[],
  before: PieceMusic,
  after: PieceMusic,
): readonly PublishedVersion[] {
  const sameBars = sameValue(musicPrints(before), musicPrints(after))
  const was = versionBodies(savedMusic(before), versions)
  const done = new Map<string, Renumbered | null>()
  const renumbered = (version: PublishedVersion): Renumbered | null => {
    const known = done.get(version.id)
    if (known !== undefined) return known
    done.set(version.id, null)
    const { from, changes } = version
    const source = versions.find(({ id }) => id === from)
    const wasOn = from === undefined ? savedMusic(before) : was.get(from)
    const nowOn =
      from === undefined ? savedMusic(after) : source ? renumbered(source)?.body : undefined
    if (!wasOn || !nowOn) return null
    const moved = spansStanding(
      sameBars && from === undefined
        ? changes
        : changesRenumbered(changes, barPrints(wasOn), nowOn),
      was.get(version.id),
      nowOn,
    )
    const next = { changes: moved, body: changesApplied(nowOn, moved) }
    done.set(version.id, next)
    return next
  }
  return versions.map((version) => ({
    ...version,
    changes: renumbered(version)?.changes ?? version.changes,
  }))
}
