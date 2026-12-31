import { isRecord } from '@/shared/lib'
import { musicPrintsOf } from './music-changes'
import type { MusicChanges, MusicPrints } from './types'

const BUILT_IN_VERSIONS = ['original', 'simple', 'easy'] as const
export type BuiltInVersion = (typeof BUILT_IN_VERSIONS)[number]

export type VersionParams = Readonly<Record<string, string | number | boolean>>

export interface SavedVersion {
  readonly id: string
  readonly name: string
  readonly params: VersionParams
  readonly changes?: MusicChanges
}

export type ChangesReader = (saved: unknown) => MusicChanges | null

export interface SongVersions {
  readonly list: readonly SavedVersion[]
  readonly opens: string
  readonly next: number
  readonly names: Readonly<Record<string, string>>
  readonly basePrints?: Readonly<Record<string, MusicPrints>>
}

export const VERSION_NAME_MAX = 60

const SAVED_ID = /^v[1-9]\d*$/
const isBuiltIn = (value: unknown): value is BuiltInVersion =>
  BUILT_IN_VERSIONS.some((each) => each === value)

const HARMONY_VERSION = /^harmony:([a-z0-9-]{1,40})$/

export const isHarmonyId = (value: unknown): value is string =>
  typeof value === 'string' && /^[a-z0-9-]{1,40}$/.test(value)

export const harmonyVersionId = (harmony: string): string => `harmony:${harmony}`

export function harmonyOfVersion(id: string): string | null {
  return HARMONY_VERSION.exec(id)?.[1] ?? null
}

const PUBLISHED_VERSION = /^built:([a-z0-9-]{1,40})$/

export const publishedVersionId = (version: string): string => `built:${version}`

export function publishedOfVersion(id: string): string | null {
  return PUBLISHED_VERSION.exec(id)?.[1] ?? null
}

const ORIGINAL_BASE = 'original'

export const baseOfVersion = (id: string): string =>
  PUBLISHED_VERSION.test(id) ? id : ORIGINAL_BASE

const isBase = (value: string): boolean => value === ORIGINAL_BASE || PUBLISHED_VERSION.test(value)

export const isVersionRef = (value: unknown): value is string =>
  typeof value === 'string' && (SAVED_ID.test(value) || PUBLISHED_VERSION.test(value))

export const isFixedVersion = (value: unknown): value is string =>
  isBuiltIn(value) ||
  (typeof value === 'string' && (HARMONY_VERSION.test(value) || PUBLISHED_VERSION.test(value)))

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

function savedVersionOf(value: unknown, readChanges: ChangesReader): SavedVersion | null {
  if (!isRecord(value) || !isVersionRef(value.id)) return null
  if (PUBLISHED_VERSION.test(value.id) && value.changes === undefined) return null
  const name = typeof value.name === 'string' ? value.name.trim().slice(0, VERSION_NAME_MAX) : ''
  if (!name) return null
  if (value.changes === undefined) return { id: value.id, name, params: paramsOf(value.params) }
  const changes = readChanges(value.changes)
  return changes ? { id: value.id, name, params: {}, changes } : null
}

export function songVersionsOf(value: unknown, readChanges: ChangesReader): SongVersions | null {
  if (!isRecord(value)) return null
  const seen = new Set<string>()
  const list = (Array.isArray(value.list) ? value.list : []).flatMap((each) => {
    const version = savedVersionOf(each, readChanges)
    if (!version || seen.has(version.id)) return []
    seen.add(version.id)
    return [version]
  })
  const opens =
    typeof value.opens === 'string' && (isFixedVersion(value.opens) || seen.has(value.opens))
      ? value.opens
      : 'original'
  const past =
    Math.max(
      0,
      ...list.filter((each) => SAVED_ID.test(each.id)).map((each) => Number(each.id.slice(1))),
    ) + 1
  const next = typeof value.next === 'number' && Number.isSafeInteger(value.next) ? value.next : 1
  const names: Record<string, string> = {}
  if (isRecord(value.names)) {
    for (const [id, name] of Object.entries(value.names)) {
      const kept = typeof name === 'string' ? name.trim().slice(0, VERSION_NAME_MAX) : ''
      if (isFixedVersion(id) && kept) names[id] = kept
    }
  }
  if (list.length === 0 && opens === 'original' && Object.keys(names).length === 0) return null
  const basePrints: Record<string, MusicPrints> = {}
  if (isRecord(value.basePrints)) {
    for (const [base, prints] of Object.entries(value.basePrints)) {
      const read = musicPrintsOf(prints)
      if (isBase(base) && read) basePrints[base] = read
    }
  }
  return {
    list,
    opens,
    next: Math.max(next, past),
    names,
    ...(Object.keys(basePrints).length > 0 ? { basePrints } : {}),
  }
}

export const isBuiltInVersion = isBuiltIn
