export interface LearnEdit {
  readonly edit: boolean
}

export type PersonalLibraryShown = 'all' | 'lessons' | 'courses'
export type PersonalLibrarySort = 'recent' | 'name'
export interface PersonalLibraryView {
  readonly q: string
  readonly kind: PersonalLibraryShown
  readonly sort: PersonalLibrarySort
}
