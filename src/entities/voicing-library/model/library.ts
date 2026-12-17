import { sameShape, type Shape } from '@/shared/lib/music'
import { keptName, LABEL_MOST, NAME_MOST, type SavedVoicing, type VoicingSection } from './types'

export interface VoicingLibrary {
  readonly voicings: readonly SavedVoicing[]
  readonly next: number
}

export interface NewVoicing extends Shape {
  readonly name: string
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
  id: string,
  change: (voicing: SavedVoicing) => SavedVoicing,
): VoicingLibrary => ({
  ...library,
  voicings: library.voicings.map((each) => (each.id === id ? change(each) : each)),
})

export const withShape = (library: VoicingLibrary, id: string, made: NewVoicing): VoicingLibrary =>
  changed(library, id, (each) => ({
    ...each,
    name: keptName(made.name, NAME_MOST) ?? each.name,
    keys: [...made.keys].sort((a, b) => a - b),
    root: made.root,
  }))

export const renamed = (library: VoicingLibrary, id: string, name: string): VoicingLibrary =>
  changed(library, id, (each) => ({ ...each, name: keptName(name, NAME_MOST) ?? each.name }))

export const moved = (library: VoicingLibrary, id: string, folder: string | null): VoicingLibrary =>
  changed(library, id, (each) => ({
    ...each,
    folder: folder === null ? null : keptName(folder, LABEL_MOST),
  }))

export const tagged = (library: VoicingLibrary, id: string, tag: string): VoicingLibrary =>
  changed(library, id, (each) => {
    const kept = keptName(tag, LABEL_MOST)
    if (kept === null) return each
    const tags = each.tags.includes(kept)
      ? each.tags.filter((other) => other !== kept)
      : [...each.tags, kept]
    return { ...each, tags }
  })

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

export const without = (library: VoicingLibrary, id: string): VoicingLibrary => ({
  ...library,
  voicings: library.voicings.filter((each) => each.id !== id),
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
