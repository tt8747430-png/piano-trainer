import type { NetFailure } from '@/shared/api/network'
import type { DocumentTableName } from '@/shared/api/supabase'
import { STATE_ID, type CloudSync } from '@/shared/api/sync'
import { sameValue } from '../same-value'
import { isRecord } from '../saved'
import { carriedForward, saveNow, type SaveSteps } from '../saved-store'
import { accountSaves, type Entered } from './account-saves'
import { mergeDocuments, type SyncDocument } from './merge'
import { numbersApart, renumbered } from './numbers-apart'

export interface SyncedSave {
  readonly table: DocumentTableName
  readonly key: string
  readonly steps?: SaveSteps
  readonly joinedFields?: readonly string[]
  keepBoth?(sides: MergedSides): Readonly<Record<string, unknown>>
}

export interface MergedSides {
  readonly merged: Readonly<Record<string, unknown>>
  readonly mine: Readonly<Record<string, unknown>>
  readonly theirs: Readonly<Record<string, unknown>>
  readonly base: Readonly<Record<string, unknown>>
}

interface Versioned {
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
  enter(account: string): Entered
  forgetAccount(): void
  noteRestored(): void
  setAside(key: string): string[]
  syncNow(): Promise<SyncOutcome>
  status(): SyncStatus
  subscribe(listener: () => void): () => void
  onChange(listener: () => void): () => void
}

interface Sent {
  readonly document: SyncDocument
  readonly from: SyncDocument
}

interface Entry {
  readonly base: SyncDocument | null
  readonly changedAt: string | null
  readonly sent?: Sent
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

const documentOf = ({ state, version }: Save, updatedAt: string): SyncDocument => ({
  id: STATE_ID,
  data: { ...state, [VERSION_FIELD]: version },
  updatedAt,
  deleted: false,
})

function carriedTo(
  version: number | undefined,
  document: SyncDocument,
  steps: SaveSteps,
): SyncDocument {
  const from = versionOf(document)
  if (version === undefined || from >= version) return document
  const { [VERSION_FIELD]: _version, ...state } = document.data
  const carried = carriedForward(state, from, version, steps)
  return carried ? { ...document, data: { ...carried, [VERSION_FIELD]: version } } : document
}

export function createSyncRunner({
  cloud,
  saves,
  taken = [],
  deviceSaves = [],
  storage,
  announce,
  now = () => new Date().toISOString(),
}: {
  cloud: CloudSync
  saves: readonly SyncedSave[]
  taken?: readonly TakenSyncSave[]
  deviceSaves?: readonly string[]
  storage: Storage
  announce: (key: string) => void
  now?: () => string
}): SyncRunner {
  const tableOf = new Map(saves.map((save) => [save.key, save.table]))
  const accounts = accountSaves(storage, [
    ...saves.map((save) => save.key),
    ...deviceSaves,
    JOURNAL_KEY,
  ])
  let loadedFor = accounts.owner()
  let access: 'open' | 'refused' | 'left' = 'open'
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

  const noteChange = (key: string) => {
    const table = tableOf.get(key)
    if (!table) return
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
      if (access === 'left') return
      const was = storage.getItem(key)
      storage.setItem(key, value)
      if (value !== was) noteChange(key)
    },
    removeItem: (key) => {
      if (access === 'left') return
      const was = storage.getItem(key)
      storage.removeItem(key)
      if (was !== null) noteChange(key)
    },
    clear: () => storage.clear(),
  }

  const apply = (key: string, document: SyncDocument) => {
    const { [VERSION_FIELD]: version, ...state } = document.data
    const json = JSON.stringify({ state, version })
    if (storage.getItem(key) === json) return
    storage.setItem(key, json)
    announce(key)
  }

  const keepAside = (key: string, document: SyncDocument) => {
    const { [VERSION_FIELD]: version, ...state } = document.data
    const aside = `${key}.v${versionOf(document)}`
    if (storage.getItem(aside) === null) storage.setItem(aside, JSON.stringify({ state, version }))
  }

  const renumberHere = (numbers: ReadonlyMap<string, string>) => {
    saveNow()
    for (const key of [...saves.map((save) => save.key), ...deviceSaves]) {
      const was = storage.getItem(key)
      const save = saveOf(was)
      if (!save) continue
      const json = JSON.stringify({ ...save, state: renumbered(save.state, numbers) })
      if (json === was) continue
      watched.setItem(key, json)
      announce(key)
    }
  }

  const noteSent = (table: DocumentTableName, sent: Sent) => {
    try {
      record(table, { ...entryOf(table), sent })
    } catch {
      refresh()
    }
  }

  const mergedFor =
    ({ joinedFields, keepBoth }: SyncedSave) =>
    (target: SyncDocument, other: SyncDocument, base: SyncDocument | null): SyncDocument => {
      if (versionOf(other) !== versionOf(target)) return target
      const together = mergeDocuments(target, other, base ?? EMPTY, joinedFields)
      if (!keepBoth || together.deleted) return together
      const sides = { mine: target.data, theirs: other.data, base: (base ?? EMPTY).data }
      return { ...together, data: keepBoth({ merged: together.data, ...sides }) }
    }

  const settle = (save: SyncedSave, { document, from }: Sent) => {
    saveNow()
    const { table, key } = save
    const { changedAt } = entryOf(table)
    const json = storage.getItem(key)
    const here = saveOf(json)
    const held = here && documentOf(here, changedAt ?? now())
    const unchanged = held !== null && sameValue(held.data, from.data)
    if (held && !sameValue(document, from))
      apply(key, unchanged ? document : mergedFor(save)(held, document, from))
    record(table, { base: document, changedAt: unchanged ? null : changedAt })
  }

  async function syncSave(save: SyncedSave): Promise<SyncOutcome> {
    const { table, key, steps = {} } = save
    const merged = mergedFor(save)
    const fetched = await cloud.fetch(table)
    if (!fetched.ok) return fetched.reason
    if (access !== 'open') return 'failed'
    saveNow()
    const local = saveOf(storage.getItem(key))
    const sent = fetched.value
    const before = entryOf(table).sent
    if (before && sent && sameValue(sent.data, before.document.data))
      settle(save, {
        document: carriedTo(local?.version, before.document, steps),
        from: carriedTo(local?.version, before.from, steps),
      })
    const entry = entryOf(table)
    const settled = saveOf(storage.getItem(key))
    if (sent && local && versionOf(sent) > local.version) return 'synced'
    if (sent && local && versionOf(sent) < local.version) keepAside(key, sent)
    const carried = (document: SyncDocument | null) =>
      document && carriedTo(local?.version, document, steps)
    const theirs = carried(sent)
    const known = carried(entry.base)
    const mine = settled && documentOf(settled, entry.changedAt ?? entry.base?.updatedAt ?? now())
    const changedThere = theirs !== null && (known === null || !sameValue(theirs, known))
    const changedHere =
      mine !== null && (entry.changedAt !== null || entry.base === null || theirs === null)
    if (!changedHere) {
      if (theirs && changedThere) {
        if (!local || versionOf(theirs) === local.version) apply(key, theirs)
        record(table, { base: theirs, changedAt: null })
      }
      return 'synced'
    }
    if (theirs && changedThere && versionOf(theirs) === versionOf(mine)) {
      const numbers = numbersApart(mine.data, theirs.data, (known ?? EMPTY).data)
      if (numbers.size > 0) {
        renumberHere(numbers)
        return syncSave(save)
      }
    }
    const first = entry.base === null
    let target =
      theirs && changedThere
        ? merged(first ? { ...mine, updatedAt: '' } : mine, theirs, known)
        : mine
    let base = theirs
    for (let push = 0; push < PUSHES; push++) {
      noteSent(table, { document: target, from: mine })
      const pushed = await cloud.push(table, target, base)
      if (!pushed.ok) return pushed.reason
      if (access !== 'open') return 'failed'
      if (pushed.value === null) {
        settle(save, { document: target, from: mine })
        return 'synced'
      }
      if (versionOf(pushed.value) > versionOf(target)) return 'synced'
      const newer = carriedTo(local?.version, pushed.value, steps)
      target = merged(target, newer, base)
      base = newer
    }
    return 'failed'
  }

  async function takeSave({ table, into, take }: TakenSyncSave): Promise<SyncOutcome> {
    const fetched = await cloud.fetch(table)
    if (!fetched.ok) return fetched.reason
    if (access !== 'open') return 'failed'
    saveNow()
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
  let askedAgain = false
  async function runUntilSent(): Promise<SyncOutcome> {
    let outcome: SyncOutcome
    do {
      askedAgain = false
      outcome = await run()
    } while (askedAgain && outcome === 'synced' && status.waiting > 0)
    return outcome
  }
  async function run(): Promise<SyncOutcome> {
    state = 'syncing'
    refresh()
    let outcome: SyncOutcome = 'synced'
    const steps = [
      ...taken.map((save) => () => takeSave(save)),
      ...saves.map((save) => () => syncSave(save)),
    ]
    for (const step of steps) {
      const result = access === 'open' ? await step() : 'failed'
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
    enter: (account) => {
      saveNow()
      const entered = accounts.enter(account)
      const loaded = loadedFor === null || loadedFor === account
      if (entered === 'noRoom') {
        access = 'refused'
        return entered
      }
      access = entered === 'same' && loaded ? 'open' : 'left'
      if (access === 'left') return 'switched'
      loadedFor = account
      return entered
    },
    forgetAccount: () => {
      storage.removeItem(JOURNAL_KEY)
      accounts.forget()
    },
    noteRestored: () => {
      for (const { table } of saves) record(table, { ...entryOf(table), changedAt: now() })
      refresh()
    },
    setAside: accounts.aside,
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
      askedAgain = true
      running ??= runUntilSent().finally(() => {
        running = null
      })
      return running
    },
  }
}
