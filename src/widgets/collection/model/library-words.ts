export const LIBRARY_KINDS = ['exercises', 'accompaniment', 'progressions'] as const
export type LibraryKind = (typeof LIBRARY_KINDS)[number]

export type GroupWord = 'book' | 'style'

export const libraryFoldId = (kind: LibraryKind, section: string) => `library:${kind}:${section}`
