export interface LearnEdit {
  readonly edit: boolean
}

export type MadeByYouShown = 'all' | 'lessons' | 'courses'
export type MadeByYouSort = 'recent' | 'name'
export interface MadeByYouView {
  readonly q: string
  readonly kind: MadeByYouShown
  readonly sort: MadeByYouSort
}
