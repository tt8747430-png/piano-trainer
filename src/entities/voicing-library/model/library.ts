import { sameShape, type Shape } from '@/shared/lib/music'
import { keptName, LABEL_MOST, NAME_MOST, type SavedVoicing, type VoicingSection } from './types'

export interface VoicingLibrary {
  readonly voicings: readonly SavedVoicing[]
  readonly next: number
}

export interface NewVoicing extends Shape {
  readonly name: string
}

export interface PlacedVoicing {
  readonly voicing: SavedVoicing
  readonly at: number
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
    folder: null,
    tags: [],
  }
  return { voicings: [...library.voicings, voicing], next: library.next + 1 }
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

export const moved = (
  library: VoicingLibrary,
  ids: readonly string[],
  folder: string | null,
): VoicingLibrary =>
  changed(library, ids, (each) => ({
    ...each,
    folder: folder === null ? null : keptName(folder, LABEL_MOST),
  }))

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
    voicings: [...library.voicings.slice(0, at), copy, ...library.voicings.slice(at)],
    next: library.next + 1,
  }
}

export const placesOf = (library: VoicingLibrary, ids: readonly string[]): PlacedVoicing[] =>
  library.voicings.flatMap((voicing, at) => (ids.includes(voicing.id) ? [{ voicing, at }] : []))

export const without = (library: VoicingLibrary, ids: readonly string[]): VoicingLibrary => ({
  ...library,
  voicings: library.voicings.filter((each) => !ids.includes(each.id)),
})

export const putBack = (
  library: VoicingLibrary,
  gone: readonly PlacedVoicing[],
): VoicingLibrary => ({
  ...library,
  voicings: [...gone]
    .sort((a, b) => a.at - b.at)
    .filter(({ voicing }) => !library.voicings.some((each) => each.id === voicing.id))
    .reduce<SavedVoicing[]>(
      (list, { voicing, at }) => [...list.slice(0, at), voicing, ...list.slice(at)],
      [...library.voicings],
    ),
})

export const foldersOf = (voicings: readonly SavedVoicing[]): string[] =>
  [...new Set(voicings.flatMap((each) => (each.folder === null ? [] : [each.folder])))].sort(byName)

export const tagsOf = (voicings: readonly SavedVoicing[]): string[] =>
  [...new Set(voicings.flatMap((each) => each.tags))].sort(byName)

export function sections(
  voicings: readonly SavedVoicing[],
  query: string,
  tag: string | null,
): VoicingSection[] {
  const words = query.trim().toLowerCase()
  const shown = voicings.filter(
    (each) =>
      (tag === null || each.tags.includes(tag)) &&
      (words === '' ||
        [each.name, each.folder ?? '', ...each.tags].some((text) =>
          text.toLowerCase().includes(words),
        )),
  )
  const sorted = (list: readonly SavedVoicing[]) => [...list].sort((a, b) => byName(a.name, b.name))
  return [
    ...foldersOf(shown).map((folder) => ({
      folder,
      voicings: sorted(shown.filter((each) => each.folder === folder)),
    })),
    { folder: null, voicings: sorted(shown.filter((each) => each.folder === null)) },
  ].filter((section) => section.voicings.length > 0)
}
