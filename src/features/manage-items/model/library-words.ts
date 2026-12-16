export type LibraryKind = 'exercises' | 'accompaniment' | 'progressions'

export type GroupWord = 'book' | 'style'

export const libraryFoldId = (kind: LibraryKind, section: string) => `library:${kind}:${section}`
