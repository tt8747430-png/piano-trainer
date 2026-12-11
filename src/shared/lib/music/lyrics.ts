export interface Syllable {
  readonly text: string
  readonly hyphen: boolean
  readonly held: number
}

export type NoteLyrics = readonly (Syllable | null)[]
