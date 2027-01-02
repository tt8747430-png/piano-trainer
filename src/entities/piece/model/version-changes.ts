import { sameValue } from '@/shared/lib'
import { savedMusic } from './flows'
import type { PieceMusic } from './music'
import { musicOfSaved } from './saved-music'
import { barPrints } from './bar-prints'
import { changesRenumbered } from './changes-renumbered'
import { checkedChanges, changesApplied, versionBodies, wholeChanges } from './music-changes'
import type { ChartPiece, FlowPrints, MusicChanges, MusicPrints, PublishedVersion } from './types'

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
  if (sameValue(was, now)) return changes
  const moved = changesRenumbered(changes, was, savedMusic(after))
  if (sameBarCounts(was, now) || musicWithChanges(after, moved)) return moved
  const kept = musicWithChanges(before, changes)
  return kept ? wholeChanges(savedMusic(kept)) : moved
}

const barCounts = ({ lines, staves, hands, ossia }: FlowPrints): readonly number[] =>
  [...lines, [], ...staves, [], hands.rh, hands.lh, ossia.rh, ossia.lh].map((bars) => bars.length)

const sameBarCounts = (was: MusicPrints, now: MusicPrints): boolean =>
  sameValue(Object.values(was).map(barCounts), Object.values(now).map(barCounts))

interface Renumbered {
  readonly changes: MusicChanges
  readonly body: Readonly<Record<string, unknown>>
}

export function publishedRenumbered(
  versions: readonly PublishedVersion[],
  before: PieceMusic,
  after: PieceMusic,
): readonly PublishedVersion[] {
  if (sameValue(musicPrints(before), musicPrints(after))) return versions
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
    const moved = changesRenumbered(changes, barPrints(wasOn), nowOn)
    const next = { changes: moved, body: changesApplied(nowOn, moved) }
    done.set(version.id, next)
    return next
  }
  return versions.map((version) => ({
    ...version,
    changes: renumbered(version)?.changes ?? version.changes,
  }))
}
