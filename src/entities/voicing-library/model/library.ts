import {
  collectionHolding,
  madeCollectionId,
  itemsMoved,
  type CollectionId,
  type SavedCollection,
} from '@/entities/library/@x/voicing-library'
import { sameShape, type Shape } from '@/shared/lib/music'
import {
  keptName,
  LABEL_MOST,
  NAME_MOST,
  type SavedVoicing,
  type VoicingCollection,
  type VoicingSection,
} from './types'

export interface VoicingLibrary {
  readonly voicings: readonly SavedVoicing[]
  readonly collections: readonly VoicingCollection[]
  readonly next: number
  readonly nextFolder: number
}

export interface NewVoicing extends Shape {
  readonly name: string
}

export interface PlacedVoicing {
  readonly voicing: SavedVoicing
  readonly at: number
  readonly collection: Pick<SavedCollection, 'id' | 'name'> | null
  readonly index: number
}

const byName = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: 'base' })

export function keptShape(
  voicings: readonly SavedVoicing[],
  shape: Shape,
  except?: string,
): SavedVoicing | undefined {
  return voicings.find((each) => each.id !== except && sameShape(each, shape))
}

export function withNew(library: VoicingLibrary, made: NewVoicing): VoicingLibrary {
  const voicing: SavedVoicing = {
    id: `voicing-${library.next}`,
    name: keptName(made.name, NAME_MOST) ?? `${library.next}`,
    keys: [...made.keys].sort((a, b) => a - b),
    root: made.root,
    tags: [],
  }
  return { ...library, voicings: [...library.voicings, voicing], next: library.next + 1 }
}

const changed = (
  library: VoicingLibrary,
  ids: readonly string[],
  change: (voicing: SavedVoicing) => SavedVoicing,
): VoicingLibrary => ({
  ...library,
  voicings: library.voicings.map((each) => (ids.includes(each.id) ? change(each) : each)),
})

export const withShape = (library: VoicingLibrary, id: string, made: NewVoicing): VoicingLibrary =>
  changed(library, [id], (each) => ({
    ...each,
    name: keptName(made.name, NAME_MOST) ?? each.name,
    keys: [...made.keys].sort((a, b) => a - b),
    root: made.root,
  }))

export const renamed = (library: VoicingLibrary, id: string, name: string): VoicingLibrary =>
  changed(library, [id], (each) => ({ ...each, name: keptName(name, NAME_MOST) ?? each.name }))

const filled = (collections: readonly VoicingCollection[]): VoicingCollection[] =>
  collections.filter((each) => each.items.length > 0)

export const collectionOf = (
  library: Pick<VoicingLibrary, 'collections'>,
  id: string,
): VoicingCollection | null => collectionHolding(library.collections, id) ?? null

export const filed = (
  library: VoicingLibrary,
  ids: readonly string[],
  to: CollectionId | null,
): VoicingLibrary => ({
  ...library,
  collections: filled(itemsMoved(library.collections, ids, to)),
})

export const collectionNamed = (
  library: Pick<VoicingLibrary, 'collections'>,
  name: string,
): VoicingCollection | undefined => {
  const kept = keptName(name, LABEL_MOST)
  return library.collections.find((each) => each.name === kept)
}

export function withCollection(
  library: VoicingLibrary,
  name: string,
  ids: readonly string[],
): { readonly library: VoicingLibrary; readonly id: CollectionId } | null {
  const kept = keptName(name, LABEL_MOST)
  if (kept === null || ids.length === 0) return null
  const found = collectionNamed(library, kept)
  if (found) return { library: filed(library, ids, found.id), id: found.id }
  const made: VoicingCollection = {
    id: madeCollectionId(library.nextFolder),
    kind: 'voicings',
    name: kept,
    parent: null,
    items: [],
  }
  return {
    library: {
      ...filed({ ...library, collections: [...library.collections, made] }, ids, made.id),
      nextFolder: library.nextFolder + 1,
    },
    id: made.id,
  }
}

export function renamedCollection(
  library: VoicingLibrary,
  id: CollectionId,
  name: string,
): VoicingLibrary | null {
  const kept = keptName(name, LABEL_MOST)
  const other = kept === null ? undefined : collectionNamed(library, kept)
  if (kept === null || (other && other.id !== id)) return null
  if (!library.collections.some((each) => each.id === id)) return null
  return {
    ...library,
    collections: library.collections.map((each) =>
      each.id === id ? { ...each, name: kept } : each,
    ),
  }
}

export const withoutCollection = (library: VoicingLibrary, id: CollectionId): VoicingLibrary => ({
  ...library,
  collections: library.collections.filter((each) => each.id !== id),
})

export const allTagged = (voicings: readonly SavedVoicing[], tag: string): boolean =>
  voicings.length > 0 && voicings.every((each) => each.tags.includes(tag))

export function tagged(
  library: VoicingLibrary,
  ids: readonly string[],
  tag: string,
): VoicingLibrary {
  const kept = keptName(tag, LABEL_MOST)
  if (kept === null) return library
  const off = allTagged(
    library.voicings.filter((each) => ids.includes(each.id)),
    kept,
  )
  return changed(library, ids, (each) => ({
    ...each,
    tags: off
      ? each.tags.filter((other) => other !== kept)
      : each.tags.includes(kept)
        ? each.tags
        : [...each.tags, kept],
  }))
}

export function duplicated(library: VoicingLibrary, id: string, name: string): VoicingLibrary {
  const from = library.voicings.find((each) => each.id === id)
  if (!from) return library
  const copy: SavedVoicing = { ...from, id: `voicing-${library.next}`, name }
  const at = library.voicings.indexOf(from) + 1
  return {
    ...library,
    voicings: [...library.voicings.slice(0, at), copy, ...library.voicings.slice(at)],
    collections: library.collections.map((each) => {
      const next = each.items.indexOf(id) + 1
      return next > 0
        ? { ...each, items: [...each.items.slice(0, next), copy.id, ...each.items.slice(next)] }
        : each
    }),
    next: library.next + 1,
  }
}

export const placesOf = (library: VoicingLibrary, ids: readonly string[]): PlacedVoicing[] =>
  library.voicings.flatMap((voicing, at) => {
    if (!ids.includes(voicing.id)) return []
    const collection = collectionOf(library, voicing.id)
    return [
      {
        voicing,
        at,
        collection: collection && { id: collection.id, name: collection.name },
        index: collection ? collection.items.indexOf(voicing.id) : 0,
      },
    ]
  })

export const without = (library: VoicingLibrary, ids: readonly string[]): VoicingLibrary => ({
  ...library,
  voicings: library.voicings.filter((each) => !ids.includes(each.id)),
  collections: filled(itemsMoved(library.collections, ids, null)),
})

function placedBack(
  collections: readonly VoicingCollection[],
  { voicing, collection, index }: PlacedVoicing,
): VoicingCollection[] {
  if (collection === null) return [...collections]
  const kept = collections.find((each) => each.id === collection.id)
  if (!kept)
    return [...collections, { ...collection, kind: 'voicings', parent: null, items: [voicing.id] }]
  return collections.map((each) =>
    each === kept
      ? {
          ...each,
          items: [...each.items.slice(0, index), voicing.id, ...each.items.slice(index)],
        }
      : each,
  )
}

export function putBack(library: VoicingLibrary, gone: readonly PlacedVoicing[]): VoicingLibrary {
  const back = [...gone]
    .sort((a, b) => a.at - b.at)
    .filter(({ voicing }) => !library.voicings.some((each) => each.id === voicing.id))
  return {
    ...library,
    voicings: back.reduce<SavedVoicing[]>(
      (list, { voicing, at }) => [...list.slice(0, at), voicing, ...list.slice(at)],
      [...library.voicings],
    ),
    collections: [...back]
      .sort((a, b) => a.index - b.index)
      .reduce<VoicingCollection[]>(placedBack, [...library.collections]),
  }
}

export const collectionsByName = (
  library: Pick<VoicingLibrary, 'collections'>,
): VoicingCollection[] => library.collections.toSorted((a, b) => byName(a.name, b.name))

export const tagsOf = (voicings: readonly SavedVoicing[]): string[] =>
  [...new Set(voicings.flatMap((each) => each.tags))].sort(byName)

export function sections(
  library: Pick<VoicingLibrary, 'voicings' | 'collections'>,
  query: string,
  tag: string | null,
): VoicingSection[] {
  const words = query.trim().toLowerCase()
  const shown = library.voicings.filter(
    (each) =>
      (tag === null || each.tags.includes(tag)) &&
      (words === '' ||
        [each.name, collectionOf(library, each.id)?.name ?? '', ...each.tags].some((text) =>
          text.toLowerCase().includes(words),
        )),
  )
  const sorted = (list: readonly SavedVoicing[]) => [...list].sort((a, b) => byName(a.name, b.name))
  const filed = new Set(library.collections.flatMap((each) => each.items))
  return [
    ...collectionsByName(library).map((collection) => ({
      collection,
      voicings: sorted(shown.filter((each) => collection.items.includes(each.id))),
    })),
    { collection: null, voicings: sorted(shown.filter((each) => !filed.has(each.id))) },
  ].filter((section) => section.voicings.length > 0)
}
