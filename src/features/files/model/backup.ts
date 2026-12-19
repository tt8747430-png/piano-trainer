import { LIBRARY_STORAGE_KEY, LIBRARY_VERSION } from '@/entities/library'
import {
  DIAGRAM_INVERSIONS_STORAGE_KEY,
  DIAGRAM_INVERSIONS_VERSION,
} from '@/entities/diagram-inversion'
import { PERSONAL_STORAGE_KEY, PERSONAL_VERSION } from '@/entities/course'
import { PATTERNS_STORAGE_KEY, PATTERNS_VERSION } from '@/entities/pattern'
import { CHORD_SHEETS_STORAGE_KEY, PIECES_STORAGE_KEY, PIECES_VERSION } from '@/entities/piece'
import { PRACTICE_LIBRARY_STORAGE_KEY, PRACTICE_LIBRARY_VERSION } from '@/entities/practice-library'
import { PROGRESS_STORAGE_KEY, PROGRESS_VERSION } from '@/entities/progress'
import { SETTINGS_STORAGE_KEY, SETTINGS_VERSION } from '@/entities/settings'
import { TAKES_STORAGE_KEY, TAKES_VERSION } from '@/entities/take'
import { VIEWS_STORAGE_KEY, VIEWS_VERSION } from '@/entities/views'
import { isRecord, unguarded } from '@/shared/lib'

const STORES = {
  [SETTINGS_STORAGE_KEY]: SETTINGS_VERSION,
  [PROGRESS_STORAGE_KEY]: PROGRESS_VERSION,
  [PIECES_STORAGE_KEY]: PIECES_VERSION,
  [PATTERNS_STORAGE_KEY]: PATTERNS_VERSION,
  [TAKES_STORAGE_KEY]: TAKES_VERSION,
  [VIEWS_STORAGE_KEY]: VIEWS_VERSION,
  [LIBRARY_STORAGE_KEY]: LIBRARY_VERSION,
  [DIAGRAM_INVERSIONS_STORAGE_KEY]: DIAGRAM_INVERSIONS_VERSION,
  [PRACTICE_LIBRARY_STORAGE_KEY]: PRACTICE_LIBRARY_VERSION,
  [PERSONAL_STORAGE_KEY]: PERSONAL_VERSION,
} as const
type SaveKey = keyof typeof STORES
const SAVE_KEYS = Object.keys(STORES).filter((key): key is SaveKey => key in STORES)
const TAKEN_KEYS = [CHORD_SHEETS_STORAGE_KEY] as const
const RESTORED_KEYS = [...SAVE_KEYS, ...TAKEN_KEYS]

const KIND = 'piano-trainer-backup'
const FORMAT = 1

interface Save {
  readonly state: unknown
  readonly version: number
}

export interface Backup {
  readonly made: string
  readonly saves: Readonly<Partial<Record<(typeof RESTORED_KEYS)[number], Save>>>
}

const isSave = (value: unknown): value is Save =>
  isRecord(value) && 'state' in value && typeof value.version === 'number'

function readSave(json: string | null): Save | null {
  if (json === null) return null
  try {
    const saved: unknown = JSON.parse(json)
    return isSave(saved) ? saved : null
  } catch {
    return null
  }
}

export function writeBackup(storage: Storage, now: Date): string {
  const saves = Object.fromEntries(
    SAVE_KEYS.flatMap((key) => {
      const save = readSave(storage.getItem(key))
      return save ? [[key, save]] : []
    }),
  )
  return JSON.stringify({ kind: KIND, format: FORMAT, made: now.toISOString(), saves })
}

export const backupTitle = (now: Date, named: (date: string) => string): string =>
  named(now.toISOString().slice(0, 10))

function readBackup(text: string): Backup | null {
  let file: unknown
  try {
    file = JSON.parse(text)
  } catch {
    return null
  }
  if (!isRecord(file) || file.kind !== KIND || file.format !== FORMAT || !isRecord(file.saves))
    return null
  const { saves } = file
  const kept = Object.fromEntries(
    RESTORED_KEYS.flatMap((key) => {
      const save = saves[key]
      return isSave(save) ? [[key, save]] : []
    }),
  )
  return { made: typeof file.made === 'string' ? file.made : '', saves: kept }
}

const LARGEST_BACKUP = 50 * 1024 * 1024

export type BackupFileProblem = 'tooLarge' | 'notRead' | 'notBackup'

export type OpenedBackup =
  | { readonly ok: true; readonly backup: Backup }
  | { readonly ok: false; readonly problem: BackupFileProblem }

export async function openBackup(file: {
  readonly size: number
  text(): Promise<string>
}): Promise<OpenedBackup> {
  if (file.size > LARGEST_BACKUP) return { ok: false, problem: 'tooLarge' }
  const text = await file.text().catch(() => null)
  if (text === null) return { ok: false, problem: 'notRead' }
  const backup = readBackup(text)
  return backup ? { ok: true, backup } : { ok: false, problem: 'notBackup' }
}

export const hasOtherVersions = (backup: Backup): boolean =>
  TAKEN_KEYS.some((key) => backup.saves[key] !== undefined) ||
  SAVE_KEYS.some((key) => {
    const save = backup.saves[key]
    return save !== undefined && save.version !== STORES[key]
  })

export function restoreBackup(storage: Storage, backup: Backup): boolean {
  const raw = unguarded(storage)
  const attempt = (act: () => void) => {
    try {
      act()
    } catch {}
  }
  const read = (key: string) => {
    try {
      return raw.getItem(key)
    } catch {
      return null
    }
  }
  const put = (key: string, json: string | null) =>
    attempt(() => (json === null ? raw.removeItem(key) : raw.setItem(key, json)))
  const before = RESTORED_KEYS.map((key) => [key, read(key)] as const)
  const held = RESTORED_KEYS.every((key) => {
    const save = backup.saves[key]
    const json = save ? JSON.stringify(save) : null
    put(key, json)
    return read(key) === json
  })
  if (held) return true
  for (const key of RESTORED_KEYS) put(key, null)
  for (const [key, json] of before) put(key, json)
  return false
}
