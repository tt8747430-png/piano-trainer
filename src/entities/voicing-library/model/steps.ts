import { isRecord, withoutFields } from '@/shared/lib'

function voicingFoldersBecomeCollections(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const voicings = Array.isArray(saved.voicings) ? saved.voicings : []
  const names: string[] = []
  const items = new Map<string, string[]>()
  const kept = voicings.map((voicing: unknown) => {
    if (!isRecord(voicing)) return voicing
    const { folder, ...rest } = voicing
    if (typeof folder === 'string' && typeof voicing.id === 'string') {
      if (!items.has(folder)) {
        names.push(folder)
        items.set(folder, [])
      }
      items.get(folder)?.push(voicing.id)
    }
    return rest
  })
  return {
    ...saved,
    voicings: kept,
    collections: names.map((name, at) => ({
      id: `folder-${at + 1}`,
      kind: 'voicings',
      name,
      parent: null,
      items: items.get(name) ?? [],
    })),
    nextFolder: names.length + 1,
  }
}

export const VOICINGS_STEPS = {
  1: voicingFoldersBecomeCollections,
  2: withoutFields('next', 'nextFolder'),
} as const
