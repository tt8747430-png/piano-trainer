export interface InBothLanguages {
  readonly en: string
  readonly ru: string
}

export type Language = keyof InBothLanguages
