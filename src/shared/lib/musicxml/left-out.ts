export const LEFT_OUT = [
  'rhythms',
  'notes',
  'tablature',
  'timeSignatures',
  'keys',
  'tempos',
  'chords',
  'endings',
  'marks',
  'clefs',
  'words',
] as const
export type LeftOut = (typeof LEFT_OUT)[number]
