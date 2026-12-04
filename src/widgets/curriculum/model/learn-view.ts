export interface LearnEdit {
  readonly edit: boolean
}

export type OwnShown = 'all' | 'lessons' | 'courses'
export type OwnSort = 'recent' | 'name'
export interface OwnLibraryView {
  readonly q: string
  readonly kind: OwnShown
  readonly sort: OwnSort
}
