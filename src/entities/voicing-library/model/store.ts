import type { StoreApi } from 'zustand/vanilla'
import { readCollection } from '@/entities/library/@x/voicing-library'
import {
  createSavedStore,
  isRecord,
  savedObject,
  type SavingOptions,
  isMidiValue,
} from '@/shared/lib'
import { canKeep, midi, pitchClass, type Midi } from '@piano/music'
import type { VoicingLibrary } from './library'
import { VOICINGS_STEPS } from './steps'
import {
  keptName,
  VOICING_LABEL_MAX,
  VOICING_NAME_MAX,
  type SavedVoicing,
  type VoicingCollection,
} from './types'

export const VOICINGS_STORAGE_KEY = 'pt-voicings'
export const VOICINGS_VERSION = 3

export type VoicingsState = VoicingLibrary

export type VoicingsStore = StoreApi<VoicingsState>

const MOST_KEYS = 10

export const createVoicingsStore = (saving: SavingOptions = {}): VoicingsStore =>
  createSavedStore(
    {
      key: VOICINGS_STORAGE_KEY,
      version: VOICINGS_VERSION,
      initial: { voicings: [], collections: [] },
      read: sanitize,
      steps: VOICINGS_STEPS,
    },
    saving,
  )

const keysOf = (value: unknown): Midi[] =>
  Array.isArray(value)
    ? [...new Set(value.filter(isMidiValue))]
        .sort((a, b) => a - b)
        .slice(0, MOST_KEYS)
        .map((key) => midi(key))
    : []

const labelOf = (value: unknown): string | null =>
  typeof value === 'string' ? keptName(value, VOICING_LABEL_MAX) : null

function voicingOf(saved: unknown): SavedVoicing | null {
  if (!isRecord(saved)) return null
  const { id, name, keys, root, tags } = saved
  const kept = keysOf(keys)
  const named = typeof name === 'string' ? keptName(name, VOICING_NAME_MAX) : null
  if (typeof id !== 'string' || !/^voicing-\d+$/.test(id) || !named || !canKeep(kept)) return null
  if (typeof root !== 'number' || !Number.isInteger(root)) return null
  return {
    id,
    name: named,
    keys: kept,
    root: pitchClass(root),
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
  const taken = new Set<string>()
  const read = (Array.isArray(saved.collections) ? saved.collections : []).flatMap(
    (value): VoicingCollection[] => {
      const collection = readCollection(
        value,
        'voicings',
        {
          name: labelOf,
          isItem: (item): item is string => typeof item === 'string' && seen.has(item),
        },
        taken,
      )
      return collection ? [collection] : []
    },
  )
  const collections = read
    .flatMap((collection) => {
      const first = read.find((each) => each.name === collection.name)
      if (first !== collection) return []
      const items = read
        .filter((each) => each.name === collection.name)
        .flatMap((each) => each.items)
      return [{ ...collection, items }]
    })
    .filter((collection) => collection.items.length > 0)
  return { voicings, collections }
}
