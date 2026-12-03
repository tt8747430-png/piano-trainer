import { isRecord } from '@/shared/lib'

/**
 * The versions every song offers, built in (R74, VERPANEL): the song as written, and its Simplified
 * and Easy levels where it has them. They cannot be renamed or deleted.
 */
export const BUILT_IN_VERSIONS = ['original', 'simple', 'easy'] as const
export type BuiltInVersion = (typeof BUILT_IN_VERSIONS)[number]

/** A version's choices as the Player's URL writes them (its level, pattern, hands' figures): plain values. */
export type VersionParams = Readonly<Record<string, string | number | boolean>>

/** A version the learner made of a song (R74): its name and the Player's choices it plays. */
export interface SavedVersion {
  /** `v` and its number: a deleted one's is never given again. */
  readonly id: string
  readonly name: string
  readonly params: VersionParams
}

/** A song's versions the learner made, the one it opens on, and the next one's number. */
export interface SongVersions {
  /** In the order made. */
  readonly list: readonly SavedVersion[]
  /** The version the song opens on: a built-in one's name or a saved one's id. */
  readonly opens: string
  readonly next: number
  /** A built-in version's name as the learner renamed it. */
  readonly names: Readonly<Partial<Record<BuiltInVersion, string>>>
}

/** A version's name, as long as a field holds. */
export const VERSION_NAME_MAX = 60

const SAVED_ID = /^v[1-9]\d*$/
const isBuiltIn = (value: unknown): value is BuiltInVersion =>
  BUILT_IN_VERSIONS.some((each) => each === value)

/** No versions made, the song opening as written. */
export const NO_VERSIONS: SongVersions = { list: [], opens: 'original', next: 1, names: {} }

function paramsOf(value: unknown): VersionParams {
  if (!isRecord(value)) return {}
  const kept: Record<string, string | number | boolean> = {}
  for (const [key, each] of Object.entries(value)) {
    if (
      typeof each === 'string' ||
      typeof each === 'boolean' ||
      (typeof each === 'number' && Number.isFinite(each))
    )
      kept[key] = each
  }
  return kept
}

function savedVersionOf(value: unknown): SavedVersion | null {
  if (!isRecord(value) || typeof value.id !== 'string' || !SAVED_ID.test(value.id)) return null
  const name = typeof value.name === 'string' ? value.name.trim().slice(0, VERSION_NAME_MAX) : ''
  if (!name) return null
  return { id: value.id, name, params: paramsOf(value.params) }
}

/** A song's versions as saved: a version that does not read is left out, the song opening as written. */
export function songVersionsOf(value: unknown): SongVersions | null {
  if (!isRecord(value)) return null
  const seen = new Set<string>()
  const list = (Array.isArray(value.list) ? value.list : []).flatMap((each) => {
    const version = savedVersionOf(each)
    if (!version || seen.has(version.id)) return []
    seen.add(version.id)
    return [version]
  })
  const opens =
    typeof value.opens === 'string' && (isBuiltIn(value.opens) || seen.has(value.opens))
      ? value.opens
      : 'original'
  const past = Math.max(0, ...list.map((each) => Number(each.id.slice(1)))) + 1
  const next = typeof value.next === 'number' && Number.isSafeInteger(value.next) ? value.next : 1
  const names: Partial<Record<BuiltInVersion, string>> = {}
  if (isRecord(value.names)) {
    for (const [id, name] of Object.entries(value.names)) {
      const kept = typeof name === 'string' ? name.trim().slice(0, VERSION_NAME_MAX) : ''
      if (isBuiltIn(id) && kept) names[id] = kept
    }
  }
  if (list.length === 0 && opens === 'original' && Object.keys(names).length === 0) return null
  return { list, opens, next: Math.max(next, past), names }
}

/** Whether a version is one every song offers: renamed, never deleted. */
export const isBuiltInVersion = isBuiltIn
