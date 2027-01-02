import type { NetFailure } from '@/shared/api/network'
import type { DocumentTableName } from '@/shared/api/supabase'
import { STATE_ID, type CloudSync } from '@/shared/api/sync'
import { freshNumber } from '../fresh-number'
import { sameValue } from '../same-value'
import { isRecord, readSave, recordOf, type StoredSave } from '../saved'
import { overSameDisk, unguarded } from '../safe-storage'
import { carriedForward, saveNow, type JoinTabs, type SaveSteps } from '../saved-store'
import { accountSaves, type Entered } from './account-saves'
import { mergeDocuments, type MergeRules, type SyncDocument } from './merge'
import { numbersApart, renumbered } from './numbers-apart'

export interface SyncedSave extends MergeRules {
  readonly table: DocumentTableName
  readonly key: string
  readonly version: number
  readonly steps?: SaveSteps
  keepBoth?(sides: MergedSides): Readonly<Record<string, unknown>>
}

export interface MergedSides {
  readonly merged: Readonly<Record<string, unknown>>
  readonly mine: Readonly<Record<string, unknown>>
  readonly theirs: Readonly<Record<string, unknown>>
  readonly base: Readonly<Record<string, unknown>>
}

export interface TakenSyncSave {
  readonly table: DocumentTableName
  readonly into: string
  take(into: StoredSave | null, taken: StoredSave): StoredSave | null
}

export type SyncOutcome = 'synced' | NetFailure

export interface SyncStatus {
  readonly state: 'idle' | 'syncing' | 'offline' | 'failed'
  readonly waiting: number
  readonly lastSynced: string | null
}

export interface SyncRunner {
  readonly storage: Storage
  readonly join: JoinTabs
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
const DEVICE_KEY = 'pt-sync-device'
const VERSION_FIELD = '_version'
const PUSHES = 3
const MARKS_KEPT = 32
const NEVER_SYNCED: Entry = { base: null, changedAt: null }
const EMPTY: SyncDocument = { id: STATE_ID, data: {}, updatedAt: '', deleted: false }

interface Save {
  readonly state: Record<string, unknown>
  readonly version: number
}

function saveOf(json: string | null): Save | null {
  const save = readSave(json)
  return save && isRecord(save.state) ? { state: save.state, version: save.version } : null
}

const versionOf = (document: SyncDocument): number => {
  const version = document.data[VERSION_FIELD]
  return typeof version === 'number' ? version : 0
}

const nothingAt = (version: number): SyncDocument => ({
  ...EMPTY,
  data: { [VERSION_FIELD]: version },
})

const documentOf = ({ state, version }: Save, updatedAt: string): SyncDocument => ({
  id: STATE_ID,
  data: { ...state, [VERSION_FIELD]: version },
  updatedAt,
  deleted: false,
})

function stampedAfter(base: SyncDocument | null, document: SyncDocument): SyncDocument {
  if (!base || document.updatedAt > base.updatedAt || sameValue(document.data, base.data))
    return document
  const before = Date.parse(base.updatedAt)
  return Number.isNaN(before)
    ? document
    : { ...document, updatedAt: new Date(before + 1).toISOString() }
}

function carriedTo(version: number, document: SyncDocument, steps: SaveSteps): SyncDocument {
  const from = versionOf(document)
  if (from >= version) return document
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
  alone = (work) => work(),
  now = () => new Date().toISOString(),
}: {
  cloud: CloudSync
  saves: readonly SyncedSave[]
  taken?: readonly TakenSyncSave[]
  deviceSaves?: readonly string[]
  storage: Storage
  announce: (key: string) => void
  alone?: (work: () => Promise<SyncOutcome>) => Promise<SyncOutcome>
  now?: () => string
}): SyncRunner {
  const tableOf = new Map(saves.map((save) => [save.key, save.table]))
  const keyOf = new Map(saves.map((save) => [save.table, save.key]))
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
  const aheadOfDisk = new Map<DocumentTableName, Entry>()
  const disk = unguarded(storage)
  const isOnDisk = (table: DocumentTableName) => {
    const key = keyOf.get(table)
    return key === undefined || disk.getItem(key) === storage.getItem(key)
  }
  const write = (table: DocumentTableName, entry: Entry) =>
    storage.setItem(JOURNAL_KEY, JSON.stringify({ ...journal(), [table]: entry }))
  const record = (table: DocumentTableName, entry: Entry) => {
    if (isOnDisk(table)) {
      aheadOfDisk.delete(table)
      write(table, entry)
      return
    }
    aheadOfDisk.set(table, entry)
    write(table, { ...(journal()[table] ?? NEVER_SYNCED), changedAt: entry.changedAt })
  }
  const entryOf = (table: DocumentTableName): Entry =>
    aheadOfDisk.get(table) ?? journal()[table] ?? NEVER_SYNCED

  const deviceId = (): string => {
    const known = storage.getItem(DEVICE_KEY)
    if (known !== null) return known
    const drawn = String(freshNumber())
    storage.setItem(DEVICE_KEY, drawn)
    return drawn
  }
  const signed = (document: SyncDocument, base: SyncDocument | null): SyncDocument => {
    const own = deviceId()
    const others = Object.entries(base?.trail ?? {}).filter(([device]) => device !== own)
    const dropped = others.length < MARKS_KEPT ? others.length : freshNumber() % others.length
    return {
      ...document,
      trail: { ...Object.fromEntries(others.toSpliced(dropped, 1)), [own]: freshNumber() },
    }
  }
  const holds = (held: SyncDocument, sent: SyncDocument): boolean => {
    const mark = sent.trail?.[deviceId()]
    return mark !== undefined && held.trail?.[deviceId()] === mark
  }

  const isOwn = () => {
    const owner = accounts.owner()
    if (owner === null) return true
    loadedFor ??= owner
    return loadedFor === owner
  }
  const isOpen = () => access === 'open' && isOwn()

  const noteChange = (key: string) => {
    const table = tableOf.get(key)
    if (!table) return
    record(table, { ...entryOf(table), changedAt: now() })
    refresh()
    for (const listener of changeListeners) listener()
  }

  const watched = overSameDisk(
    {
      get length() {
        return storage.length
      },
      key: (index) => storage.key(index),
      getItem: (key) => storage.getItem(key),
      setItem: (key, value) => {
        if (access === 'left' || !isOwn()) return
        const was = storage.getItem(key)
        storage.setItem(key, value)
        if (value !== was) noteChange(key)
      },
      removeItem: (key) => {
        if (access === 'left' || !isOwn()) return
        const was = storage.getItem(key)
        storage.removeItem(key)
        if (was !== null) noteChange(key)
      },
      clear: () => storage.clear(),
    },
    storage,
  )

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
    (save: Pick<SyncedSave, 'joinedFields' | 'apart' | 'keepBoth'>) =>
    (target: SyncDocument, other: SyncDocument, base: SyncDocument | null): SyncDocument => {
      if (versionOf(other) !== versionOf(target)) return target
      const together = mergeDocuments(target, other, base ?? EMPTY, save)
      if (!save.keepBoth || together.deleted) return together
      const sides = { mine: target.data, theirs: other.data, base: (base ?? EMPTY).data }
      return { ...together, data: save.keepBoth({ merged: together.data, ...sides }) }
    }

  const join: JoinTabs = (key, mine, theirs, base) => {
    const sideOf = ({ state, version }: StoredSave, updatedAt: string) =>
      documentOf({ state: recordOf(state), version }, updatedAt)
    const rules = saves.find((save) => save.key === key) ?? {}
    const { data } = mergedFor(rules)(sideOf(mine, '1'), sideOf(theirs, '0'), sideOf(base, ''))
    const { [VERSION_FIELD]: _version, ...state } = data
    return { state, version: mine.version }
  }

  const documentHere = (
    { key, version }: SyncedSave,
    changedAt: string | null,
    known: SyncDocument | null,
    unchangedAt = now(),
  ): SyncDocument | null => {
    const here = saveOf(storage.getItem(key))
    if (here) return documentOf(here, changedAt ?? unchangedAt)
    return known && changedAt !== null ? { ...nothingAt(version), updatedAt: changedAt } : null
  }

  const settle = (save: SyncedSave, { document, from }: Sent) => {
    saveNow()
    const { table, key } = save
    const { changedAt } = entryOf(table)
    const held = documentHere(save, changedAt, from)
    const unchanged = held !== null && sameValue(held.data, from.data)
    if (held && !sameValue(document, from))
      apply(key, unchanged ? document : mergedFor(save)(held, document, from))
    record(table, { base: document, changedAt: unchanged ? null : changedAt })
  }

  async function syncSave(save: SyncedSave): Promise<SyncOutcome> {
    const { table, key, version, steps = {} } = save
    const merged = mergedFor(save)
    const fetched = await cloud.fetch(table)
    if (!fetched.ok) return fetched.reason
    if (!isOpen()) return 'failed'
    saveNow()
    const local = saveOf(storage.getItem(key))
    const here = local?.version ?? version
    const sent = fetched.value
    const before = entryOf(table).sent
    if (before && sent && holds(sent, before.document))
      settle(save, {
        document: carriedTo(here, before.document, steps),
        from: carriedTo(here, before.from, steps),
      })
    const entry = entryOf(table)
    if (sent && versionOf(sent) > here) return 'synced'
    if (sent && versionOf(sent) < here) keepAside(key, sent)
    const carried = (document: SyncDocument | null) => document && carriedTo(here, document, steps)
    const theirs = carried(sent)
    const known = carried(entry.base)
    const mine = documentHere(save, entry.changedAt, known, entry.base?.updatedAt)
    const changedThere = theirs !== null && (known === null || !sameValue(theirs, known))
    const changedHere =
      mine !== null && (entry.changedAt !== null || entry.base === null || theirs === null)
    if (!changedHere) {
      if (theirs && changedThere) {
        if (versionOf(theirs) === here) apply(key, theirs)
        record(table, { base: theirs, changedAt: null })
      }
      if (!theirs && !known) record(table, { base: nothingAt(here), changedAt: null })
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
      target = signed(stampedAfter(base, target), base)
      noteSent(table, { document: target, from: mine })
      const pushed = await cloud.push(table, target, base)
      if (!pushed.ok) return pushed.reason
      if (!isOpen()) return 'failed'
      if (pushed.value === null) {
        settle(save, { document: target, from: mine })
        return 'synced'
      }
      if (versionOf(pushed.value) > versionOf(target)) return 'synced'
      const newer = carriedTo(here, pushed.value, steps)
      target = merged(target, newer, base ?? known)
      base = newer
    }
    return 'failed'
  }

  async function takeSave({ table, into, take }: TakenSyncSave): Promise<SyncOutcome> {
    const fetched = await cloud.fetch(table)
    if (!fetched.ok) return fetched.reason
    if (!isOpen()) return 'failed'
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
      outcome = await alone(run)
    } while (askedAgain && outcome === 'synced' && status.waiting > 0)
    return outcome
  }
  async function run(): Promise<SyncOutcome> {
    state = 'syncing'
    for (const [table, entry] of aheadOfDisk) record(table, entry)
    refresh()
    let outcome: SyncOutcome = 'synced'
    const steps = [
      ...taken.map((save) => () => takeSave(save)),
      ...saves.map((save) => () => syncSave(save)),
    ]
    for (const step of steps) {
      const result = isOpen() ? await step() : 'failed'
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
    join,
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
      aheadOfDisk.clear()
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
