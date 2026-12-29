import { isRecord, numberFrom } from '@/shared/lib'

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

function numberedByContent(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { next: _next, nextFolder: _nextFolder, ...rest } = saved
  const taken = new Set<string>()
  const numbered = new Map<unknown, string>()
  const idFor = (kind: string, content: unknown): string => {
    let number = numberFrom(content)
    while (taken.has(`${kind}-${number}`)) number += 1
    taken.add(`${kind}-${number}`)
    return `${kind}-${number}`
  }
  const voicings = (Array.isArray(rest.voicings) ? rest.voicings : []).map((voicing: unknown) => {
    if (!isRecord(voicing)) return voicing
    const id = idFor('voicing', [voicing.name, voicing.keys, voicing.root])
    numbered.set(voicing.id, id)
    return { ...voicing, id }
  })
  const collections = (Array.isArray(rest.collections) ? rest.collections : []).map(
    (collection: unknown) => {
      if (!isRecord(collection)) return collection
      const items = (Array.isArray(collection.items) ? collection.items : []).map(
        (item: unknown) => numbered.get(item) ?? item,
      )
      return { ...collection, id: idFor('folder', [collection.name, items]), items }
    },
  )
  return { ...rest, voicings, collections }
}

export const VOICINGS_STEPS = {
  1: voicingFoldersBecomeCollections,
  2: numberedByContent,
} as const
