import type { NetFailure } from '@/shared/api/network'
import type { DocumentTableName } from '@/shared/api/supabase'
import { STATE_ID, type CloudSync } from '@/shared/api/sync'
import { isRecord } from '../saved'
import { mergeDocuments, type SyncDocument } from './merge'

export interface SyncedSave {
  readonly table: DocumentTableName
  readonly key: string
}

export interface Versioned {
  readonly state: unknown
  readonly version: number
}

export interface TakenSyncSave {
  readonly table: DocumentTableName
  readonly into: string
  take(into: Versioned | null, taken: Versioned): Versioned | null
}

export type SyncOutcome = 'synced' | NetFailure

export interface SyncStatus {
  readonly state: 'idle' | 'syncing' | 'offline' | 'failed'
  readonly waiting: number
  readonly lastSynced: string | null
}

export interface SyncRunner {
  readonly storage: Storage
  syncNow(): Promise<SyncOutcome>
  status(): SyncStatus
  subscribe(listener: () => void): () => void
  onChange(listener: () => void): () => void
}

interface Entry {
  readonly base: SyncDocument | null
  readonly changedAt: string | null
}

const JOURNAL_KEY = 'pt-sync'
const VERSION_FIELD = '_version'
const PUSHES = 3
const EMPTY: SyncDocument = { id: STATE_ID, data: {}, updatedAt: '', deleted: false }

interface Save {
  readonly state: Record<string, unknown>
  readonly version: number
}

function saveOf(json: string | null): Save | null {
  if (json === null) return null
  try {
    const saved: unknown = JSON.parse(json)
    if (!isRecord(saved)) return null
    const { state, version } = saved
    return isRecord(state) && typeof version === 'number' ? { state, version } : null
  } catch {
    return null
  }
}

const versionOf = (document: SyncDocument): number => {
  const version = document.data[VERSION_FIELD]
  return typeof version === 'number' ? version : 0
}

const sameDocument = (a: SyncDocument, b: SyncDocument) => JSON.stringify(a) === JSON.stringify(b)

export function createSyncRunner({
  cloud,
  saves,
  taken = [],
  storage,
  announce,
  now = () => new Date().toISOString(),
}: {
  cloud: CloudSync
  saves: readonly SyncedSave[]
  taken?: readonly TakenSyncSave[]
  storage: Storage
  announce: (key: string) => void
  now?: () => string
}): SyncRunner {
  const tableOf = new Map(saves.map((save) => [save.key, save.table]))
  const statusListeners = new Set<() => void>()
  const changeListeners = new Set<() => void>()
  let state: SyncStatus['state'] = 'idle'
  let lastSynced: string | null = null
  let status: SyncStatus = { state, waiting: 0, lastSynced }
  const refresh = () => {
    const entries = journal()
    const waiting = saves.filter((save) => entries[save.table]?.changedAt).length
    if (status.state === state && status.waiting === waiting && status.lastSynced === lastSynced)
      return
    status = { state, waiting, lastSynced }
    for (const listener of statusListeners) listener()
  }
  const applied = new Map<string, string>()

  const journal = (): Partial<Record<DocumentTableName, Entry>> => {
    try {
      const read: unknown = JSON.parse(storage.getItem(JOURNAL_KEY) ?? '{}')
      return typeof read === 'object' && read !== null ? read : {}
    } catch {
      return {}
    }
  }
  const record = (table: DocumentTableName, entry: Entry) =>
    storage.setItem(JOURNAL_KEY, JSON.stringify({ ...journal(), [table]: entry }))
  const entryOf = (table: DocumentTableName): Entry =>
    journal()[table] ?? { base: null, changedAt: null }

  const noteChange = (key: string, value: string | null) => {
    const table = tableOf.get(key)
    if (!table || value === applied.get(key)) return
    record(table, { ...entryOf(table), changedAt: now() })
    refresh()
    for (const listener of changeListeners) listener()
  }

  const watched: Storage = {
    get length() {
      return storage.length
    },
    key: (index) => storage.key(index),
    getItem: (key) => storage.getItem(key),
    setItem: (key, value) => {
      storage.setItem(key, value)
      noteChange(key, value)
    },
    removeItem: (key) => {
      storage.removeItem(key)
      noteChange(key, null)
    },
    clear: () => storage.clear(),
  }

  const apply = (key: string, document: SyncDocument) => {
    const { [VERSION_FIELD]: version, ...state } = document.data
    const json = JSON.stringify({ state, version })
    if (storage.getItem(key) === json) return
    storage.setItem(key, json)
    applied.set(key, json)
    announce(key)
  }

  const keepAside = (key: string, document: SyncDocument) => {
    const { [VERSION_FIELD]: version, ...state } = document.data
    const aside = `${key}.v${versionOf(document)}`
    if (storage.getItem(aside) === null) storage.setItem(aside, JSON.stringify({ state, version }))
  }

  async function syncSave({ table, key }: SyncedSave): Promise<SyncOutcome> {
    const entry = entryOf(table)
    const local = saveOf(storage.getItem(key))
    const fetched = await cloud.fetch(table)
    if (!fetched.ok) return fetched.reason
    const theirs = fetched.value
    const mine: SyncDocument | null = local && {
      id: STATE_ID,
      data: { ...local.state, [VERSION_FIELD]: local.version },
      updatedAt: entry.changedAt ?? entry.base?.updatedAt ?? now(),
      deleted: false,
    }
    const changedThere =
      theirs !== null && (entry.base === null || !sameDocument(theirs, entry.base))
    const changedHere = mine !== null && (entry.changedAt !== null || theirs === null)
    if (!changedHere) {
      if (theirs && changedThere) {
        if (!local || versionOf(theirs) === local.version) apply(key, theirs)
        record(table, { base: theirs, changedAt: null })
      }
      return 'synced'
    }
    if (theirs && local && versionOf(theirs) > local.version) {
      record(table, { base: theirs, changedAt: entry.changedAt })
      return 'synced'
    }
    if (theirs && local && versionOf(theirs) < local.version) keepAside(key, theirs)
    const merged = (target: SyncDocument, other: SyncDocument, base: SyncDocument | null) =>
      versionOf(other) === versionOf(target)
        ? mergeDocuments(target, other, base ?? EMPTY).document
        : target
    const first = entry.base === null
    let target =
      theirs && changedThere
        ? merged(first ? { ...mine, updatedAt: '' } : mine, theirs, entry.base)
        : mine
    let base = theirs
    for (let push = 0; push < PUSHES; push++) {
      const pushed = await cloud.push(table, target, base)
      if (!pushed.ok) return pushed.reason
      if (pushed.value === null) {
        if (!sameDocument(target, mine)) apply(key, target)
        const changedAt =
          entryOf(table).changedAt === entry.changedAt ? null : entryOf(table).changedAt
        record(table, { base: target, changedAt })
        return 'synced'
      }
      target = merged(target, pushed.value, base)
      base = pushed.value
    }
    return 'failed'
  }

  async function takeSave({ table, into, take }: TakenSyncSave): Promise<SyncOutcome> {
    const fetched = await cloud.fetch(table)
    if (!fetched.ok) return fetched.reason
    const theirs = fetched.value
    if (!theirs || theirs.deleted) return 'synced'
    const { [VERSION_FIELD]: _version, ...state } = theirs.data
    const read = take(saveOf(storage.getItem(into)), { state, version: versionOf(theirs) })
    if (read) {
      watched.setItem(into, JSON.stringify(read))
      announce(into)
      return 'synced'
    }
    const pushed = await cloud.push(table, { ...theirs, updatedAt: now(), deleted: true }, theirs)
    return pushed.ok ? 'synced' : pushed.reason
  }

  let running: Promise<SyncOutcome> | null = null
  async function run(): Promise<SyncOutcome> {
    state = 'syncing'
    refresh()
    let outcome: SyncOutcome = 'synced'
    const steps = [
      ...taken.map((save) => () => takeSave(save)),
      ...saves.map((save) => () => syncSave(save)),
    ]
    for (const step of steps) {
      const result = await step()
      if (result === 'offline') {
        outcome = 'offline'
        break
      }
      if (result !== 'synced') outcome = result
    }
    state = outcome === 'synced' ? 'idle' : outcome === 'offline' ? 'offline' : 'failed'
    if (outcome === 'synced') lastSynced = now()
    refresh()
    return outcome
  }

  refresh()

  return {
    storage: watched,
    status: () => status,
    subscribe: (listener) => {
      statusListeners.add(listener)
      return () => void statusListeners.delete(listener)
    },
    onChange: (listener) => {
      changeListeners.add(listener)
      return () => void changeListeners.delete(listener)
    },
    syncNow: () => {
      running ??= run().finally(() => {
        running = null
      })
      return running
    },
  }
}
