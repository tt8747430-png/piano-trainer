import type { StoreApi } from 'zustand/vanilla'
import { createSavedStore, isRecord, savedObject, type SavingOptions } from '@/shared/lib'
import { canKeep, midi, pitchClass, type Midi } from '@/shared/lib/music'
import type { VoicingLibrary } from './library'
import { keptName, LABEL_MOST, NAME_MOST, type SavedVoicing } from './types'

const VOICINGS_STORAGE_KEY = 'pt-voicings'
export const VOICINGS_VERSION = 1

export type VoicingsState = VoicingLibrary

export type VoicingsStore = StoreApi<VoicingsState>

const MOST_KEYS = 10

export const createVoicingsStore = (saving: SavingOptions = {}): VoicingsStore =>
  createSavedStore(
    {
      key: VOICINGS_STORAGE_KEY,
      version: VOICINGS_VERSION,
      initial: { voicings: [], next: 1 },
      read: sanitize,
    },
    saving,
  )

const isKey = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 127

const keysOf = (value: unknown): Midi[] =>
  Array.isArray(value)
    ? [...new Set(value.filter(isKey))]
        .sort((a, b) => a - b)
        .slice(0, MOST_KEYS)
        .map((key) => midi(key))
    : []

const labelOf = (value: unknown): string | null =>
  typeof value === 'string' ? keptName(value, LABEL_MOST) : null

function voicingOf(saved: unknown): SavedVoicing | null {
  if (!isRecord(saved)) return null
  const { id, name, keys, root, folder, tags } = saved
  const kept = keysOf(keys)
  const named = typeof name === 'string' ? keptName(name, NAME_MOST) : null
  if (typeof id !== 'string' || !/^voicing-\d+$/.test(id) || !named || !canKeep(kept)) return null
  if (typeof root !== 'number' || !Number.isInteger(root)) return null
  return {
    id,
    name: named,
    keys: kept,
    root: pitchClass(root),
    folder: labelOf(folder),
    tags: Array.isArray(tags) ? [...new Set(tags.map(labelOf).filter((tag) => tag !== null))] : [],
  }
}

function sanitize(persisted: unknown): VoicingsState {
  const saved = savedObject<VoicingsState>(persisted)
  const seen = new Set<string>()
  const voicings = (Array.isArray(saved.voicings) ? saved.voicings : []).flatMap((value) => {
    const voicing = voicingOf(value)
    if (!voicing || seen.has(voicing.id)) return []
    seen.add(voicing.id)
    return [voicing]
  })
  const past = Math.max(0, ...voicings.map((each) => Number(each.id.slice('voicing-'.length)))) + 1
  const next = typeof saved.next === 'number' && Number.isSafeInteger(saved.next) ? saved.next : 1
  return { voicings, next: Math.max(next, past) }
}
