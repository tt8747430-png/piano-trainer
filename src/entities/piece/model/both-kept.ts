import { isRecord, sameValue } from '@/shared/lib'
import { editsOnMusic, type PieceEdit } from './catalog-versions'
import {
  changesBetween,
  changesOf,
  changesRenumbered,
  checkedChanges,
  musicPrintsOf,
} from './music-changes'
import { selectVersion, selectVersionSource } from './selectors'
import type { MusicChanges, MusicPrints } from './types'
import { versionChanges } from './version-changes'

type Body = Readonly<Record<string, unknown>>

export interface Sides {
  readonly merged: Body
  readonly mine: Body
  readonly theirs: Body
  readonly base: Body
}

const bodyOf = (value: unknown): Body => (isRecord(value) ? value : {})
const listOf = (value: unknown): readonly Body[] =>
  Array.isArray(value) ? value.filter(isRecord) : []
const isEmpty = (value: object) => Object.keys(value).length === 0
const byId = (list: unknown) => Object.fromEntries(listOf(list).map((each) => [each.id, each]))

function lostSide(of: (side: Body) => unknown, sides: Sides): Body | null {
  const [merged, mine, theirs, base] = [sides.merged, sides.mine, sides.theirs, sides.base].map(of)
  if (mine === undefined || theirs === undefined || sameValue(mine, theirs)) return null
  if (sameValue(mine, base) || sameValue(theirs, base)) return null
  return sameValue(merged, mine) ? sides.theirs : sides.mine
}

function lostMusic(id: string, sides: Sides): MusicChanges | null {
  const songOf = (side: Body) => {
    const song = byId(side.songs)[id]
    if (!song) return undefined
    const { title: _title, ...music } = song
    return music
  }
  const lost = lostSide(songOf, sides)
  if (!lost) return null
  const [won, music] = [songOf(sides.merged), songOf(lost)]
  return isEmpty(changesBetween(won, music))
    ? null
    : checkedChanges(byId(sides.merged.songs)[id], music)
}

function lostEdit(id: string, sides: Sides): PieceEdit | null {
  const editOf = (side: Body) => bodyOf(side.versions)[id]
  const lost = lostSide(editOf, sides)
  const changes = lost && changesOf(editOf(lost))
  if (!lost || !changes) return null
  const basePrints = musicPrintsOf(bodyOf(lost.versionBasePrints)[id])
  const source = selectVersionSource({ songs: [] }, id, 'original')
  const edit = editsOnMusic({ changes, ...(basePrints ? { basePrints } : {}) }, source)
  const music = source && selectVersion({ versions: { [id]: edit.changes } }, id)
  return music ? { ...edit, changes: versionChanges(source, music) } : edit
}

const onPrints = ({ changes, basePrints }: PieceEdit, prints: MusicPrints | null): MusicChanges =>
  basePrints && prints ? changesRenumbered(changes, basePrints, prints) : changes

interface Versions {
  readonly list: readonly Body[]
  readonly next: number
}

const versionsOf = (value: unknown): Versions => {
  const { list, next } = bodyOf(value)
  return { list: listOf(list), next: typeof next === 'number' ? next : 1 }
}

const added = ({ list, next }: Versions, version: Body): Versions => ({
  list: [...list, { ...version, id: `v${next}` }],
  next: next + 1,
})

function versionsTogether(id: string, sides: Sides): Versions {
  const savedOf = (side: Body) => bodyOf(side.songVersions)[id]
  const merged = versionsOf(savedOf(sides.merged))
  const lost = lostSide(savedOf, sides)
  if (!lost) return merged
  const theirs = versionsOf(savedOf(lost))
  const base = byId(versionsOf(savedOf(sides.base)).list)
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

function oneMarkInAPlace(annotations: unknown): Body {
  return Object.fromEntries(
    Object.entries(bodyOf(annotations)).map(([id, marks]) => {
      const seen: Body[] = []
      return [
        id,
        listOf(marks).filter((mark) => {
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
  const songVersions: Record<string, unknown> = { ...bodyOf(merged.songVersions) }
  let kept = 0
  const ids = new Set([
    ...Object.keys(byId(merged.songs)),
    ...Object.keys(bodyOf(merged.versions)),
    ...Object.keys(songVersions),
  ])
  for (const id of ids) {
    const together = versionsTogether(id, sides)
    const music = lostMusic(id, sides)
    const edit: PieceEdit | null = music ? { changes: music } : lostEdit(id, sides)
    const was = bodyOf(songVersions[id])
    const basePrints = bodyOf(was.basePrints)
    if (edit) kept += 1
    const versions = edit
      ? added(together, {
          name,
          params: {},
          changes: onPrints(edit, musicPrintsOf(basePrints.original)),
        })
      : together
    if (sameValue(versions, versionsOf(songVersions[id]))) continue
    songVersions[id] = {
      opens: 'original',
      names: {},
      ...was,
      ...versions,
      ...(edit?.basePrints && !basePrints.original
        ? { basePrints: { ...basePrints, original: edit.basePrints } }
        : {}),
    }
  }
  return kept === 0 && sameValue(songVersions, bodyOf(merged.songVersions))
    ? { data: merged, kept }
    : { data: { ...merged, songVersions }, kept }
}
