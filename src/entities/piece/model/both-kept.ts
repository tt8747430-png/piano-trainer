import { omit, sameValue, recordOf, recordsOf } from '@/shared/lib'
import { editsOnMusic, type PieceEdit } from './catalog-versions'
import { barPrints, musicPrintsOf } from './bar-prints'
import { changesRenumbered } from './changes-renumbered'
import { savedMusic } from './flows'
import { changesBetween, changesOf, checkedChanges } from './music-changes'
import { baseOfVersion } from './song-versions'
import { selectVersion, selectVersionSource } from './selectors'
import type { MusicChanges, MusicPrints } from './types'
import { musicPrints, versionChanges } from './version-changes'

type Body = Readonly<Record<string, unknown>>

interface Sides {
  readonly merged: Body
  readonly mine: Body
  readonly theirs: Body
  readonly base: Body
}

export const SONG_FACTS = ['title', 'author', 'publicId', 'note', 'band', 'added']

const isEmpty = (value: object) => Object.keys(value).length === 0
const byId = (list: unknown) => Object.fromEntries(recordsOf(list).map((each) => [each.id, each]))

function musicIn(side: Body, id: string): Body | undefined {
  const song = byId(side.songs)[id]
  return song && omit(song, SONG_FACTS)
}

function lostSide(of: (side: Body) => unknown, sides: Sides): Body | null {
  const [merged, mine, theirs, base] = [sides.merged, sides.mine, sides.theirs, sides.base].map(of)
  if (mine === undefined || theirs === undefined || sameValue(mine, theirs)) return null
  if (sameValue(mine, base) || sameValue(theirs, base)) return null
  return sameValue(merged, mine) ? sides.theirs : sides.mine
}

function lostMusic(id: string, sides: Sides): MusicChanges | null {
  const lost = lostSide((side) => musicIn(side, id), sides)
  if (!lost) return null
  const [won, music] = [musicIn(sides.merged, id), musicIn(lost, id)]
  return isEmpty(changesBetween(won, music))
    ? null
    : checkedChanges(byId(sides.merged.songs)[id], music)
}

function lostEdit(id: string, sides: Sides): PieceEdit | null {
  const editOf = (side: Body) => recordOf(side.versions)[id]
  const lost = lostSide(editOf, sides)
  const changes = lost && changesOf(editOf(lost))
  if (!lost || !changes) return null
  const basePrints = musicPrintsOf(recordOf(lost.versionBasePrints)[id])
  const source = selectVersionSource({ songs: [] }, id, 'original')
  const edit = editsOnMusic({ changes, ...(basePrints ? { basePrints } : {}) }, source)
  const music = source && selectVersion({ versions: { [id]: edit.changes } }, id)
  return music ? { ...edit, changes: versionChanges(source, music) } : edit
}

interface Versions {
  readonly list: readonly Body[]
  readonly next: number
}

const versionsOf = (value: unknown): Versions => {
  const { list, next } = recordOf(value)
  return { list: recordsOf(list), next: typeof next === 'number' ? next : 1 }
}

const added = ({ list, next }: Versions, version: Body): Versions => ({
  list: [...list, { ...version, id: `v${next}` }],
  next: next + 1,
})

interface Move {
  readonly was: MusicPrints
  readonly music: unknown
}

function moveOnto(id: string, base: string, side: Body, merged: Body): Move | null {
  const song = musicIn(merged, id)
  if (song) {
    const was = musicIn(side, id)
    return was && !sameValue(was, song) ? { was: barPrints(was), music: song } : null
  }
  const saved = recordOf(recordOf(side.songVersions)[id])
  const was = musicPrintsOf(recordOf(saved.basePrints)[base])
  const source = selectVersionSource({ songs: [] }, id, base)
  return was && source && !sameValue(was, musicPrints(source))
    ? { was, music: savedMusic(source) }
    : null
}

function versionsOnto(id: string, side: Body, merged: Body): Versions {
  const versions = versionsOf(recordOf(side.songVersions)[id])
  const list = versions.list.map((version) => {
    const changes = changesOf(version.changes)
    const move = changes && moveOnto(id, baseOfVersion(String(version.id)), side, merged)
    return move
      ? { ...version, changes: changesRenumbered(changes, move.was, move.music) }
      : version
  })
  return { ...versions, list }
}

function sideOfMerged(id: string, { merged, mine, theirs }: Sides): Body {
  const versions = recordOf(merged.songVersions)[id]
  const from = [mine, theirs].filter((side) => sameValue(recordOf(side.songVersions)[id], versions))
  const music = musicIn(merged, id)
  return from.find((side) => sameValue(musicIn(side, id), music)) ?? from[0] ?? merged
}

function versionsTogether(id: string, sides: Sides): Versions {
  const merged = versionsOnto(id, sideOfMerged(id, sides), sides.merged)
  const lost = lostSide((side) => recordOf(side.songVersions)[id], sides)
  if (!lost) return merged
  const theirs = versionsOnto(id, lost, sides.merged)
  const base = byId(versionsOnto(id, sides.base, sides.merged).list)
  const start = { ...merged, next: Math.max(merged.next, theirs.next) }
  return theirs.list.reduce<Versions>((versions, version) => {
    const key = String(version.id)
    const was = base[key]
    if (sameValue(version, was)) return versions
    const held = versions.list.find((each) => each.id === version.id)
    if (sameValue(held, version)) return versions
    if (!held) return { ...versions, list: [...versions.list, version] }
    return sameValue(held, was)
      ? { ...versions, list: versions.list.map((each) => (each === held ? version : each)) }
      : added(versions, version)
  }, start)
}

function basePrintsOf(id: string, { list }: Versions, kept: Body): Body {
  const bases = new Set(
    list.flatMap((version) =>
      version.changes === undefined ? [] : [baseOfVersion(String(version.id))],
    ),
  )
  const prints = Object.fromEntries(
    [...bases].flatMap((base) => {
      const source = selectVersionSource({ songs: [] }, id, base)
      return source ? [[base, musicPrints(source)]] : []
    }),
  )
  return { ...kept, ...prints }
}

function oneMarkInAPlace(annotations: unknown): Body {
  return Object.fromEntries(
    Object.entries(recordOf(annotations)).map(([id, marks]) => {
      const seen: Body[] = []
      return [
        id,
        recordsOf(marks).filter((mark) => {
          const taken = seen.some(
            ({ at, staff, kind }) => at === mark.at && staff === mark.staff && kind === mark.kind,
          )
          seen.push(mark)
          return !taken
        }),
      ]
    }),
  )
}

export function bothKept(sides: Sides, name: string): { data: Body; kept: number } {
  const merged = sides.merged.annotations
    ? { ...sides.merged, annotations: oneMarkInAPlace(sides.merged.annotations) }
    : sides.merged
  const songVersions: Record<string, unknown> = { ...recordOf(merged.songVersions) }
  let kept = 0
  const ids = new Set([
    ...Object.keys(byId(merged.songs)),
    ...Object.keys(recordOf(merged.versions)),
    ...Object.keys(songVersions),
  ])
  for (const id of ids) {
    const together = versionsTogether(id, sides)
    const music = lostMusic(id, sides)
    const edit: PieceEdit | null = music ? { changes: music } : lostEdit(id, sides)
    const was = recordOf(songVersions[id])
    if (edit) kept += 1
    const versions = edit
      ? added(together, {
          name,
          params: {},
          changes: edit.changes,
        })
      : together
    if (sameValue(versions, versionsOf(songVersions[id]))) continue
    const basePrints = basePrintsOf(id, versions, {
      ...(edit?.basePrints ? { original: edit.basePrints } : {}),
      ...recordOf(was.basePrints),
    })
    songVersions[id] = {
      opens: 'original',
      names: {},
      ...was,
      ...versions,
      ...(isEmpty(basePrints) ? {} : { basePrints }),
    }
  }
  return kept === 0 && sameValue(songVersions, recordOf(merged.songVersions))
    ? { data: merged, kept }
    : { data: { ...merged, songVersions }, kept }
}
