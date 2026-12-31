export interface Syllable {
  readonly text: string
  readonly hyphen: boolean
  readonly held: number
  readonly chorus?: true
}

export type NoteLyrics = readonly (Syllable | null)[]
