import type { Hand } from './fingering'

export const CLEFS = [
  'treble',
  'treble-8va',
  'treble-8vb',
  'treble-15ma',
  'treble-15mb',
  'french-violin',
  'soprano',
  'mezzo-soprano',
  'alto',
  'alto-8vb',
  'tenor',
  'tenor-8vb',
  'baritone',
  'bass',
  'bass-8va',
  'bass-8vb',
  'bass-15ma',
  'bass-15mb',
  'baritone-f',
  'subbass',
  'percussion',
  'invisible',
] as const
export type Clef = (typeof CLEFS)[number]

export type ClefShape = 'G' | 'C' | 'F' | 'percussion'

interface ClefForm {
  readonly shape: ClefShape
  readonly line: 1 | 2 | 3 | 4 | 5
  readonly octaves: -2 | -1 | 0 | 1 | 2
  readonly hidden?: true
}

export const CLEF_FORMS: Readonly<Record<Clef, ClefForm>> = {
  treble: { shape: 'G', line: 2, octaves: 0 },
  'treble-8va': { shape: 'G', line: 2, octaves: 1 },
  'treble-8vb': { shape: 'G', line: 2, octaves: -1 },
  'treble-15ma': { shape: 'G', line: 2, octaves: 2 },
  'treble-15mb': { shape: 'G', line: 2, octaves: -2 },
  'french-violin': { shape: 'G', line: 1, octaves: 0 },
  soprano: { shape: 'C', line: 1, octaves: 0 },
  'mezzo-soprano': { shape: 'C', line: 2, octaves: 0 },
  alto: { shape: 'C', line: 3, octaves: 0 },
  'alto-8vb': { shape: 'C', line: 3, octaves: -1 },
  tenor: { shape: 'C', line: 4, octaves: 0 },
  'tenor-8vb': { shape: 'C', line: 4, octaves: -1 },
  baritone: { shape: 'C', line: 5, octaves: 0 },
  bass: { shape: 'F', line: 4, octaves: 0 },
  'bass-8va': { shape: 'F', line: 4, octaves: 1 },
  'bass-8vb': { shape: 'F', line: 4, octaves: -1 },
  'bass-15ma': { shape: 'F', line: 4, octaves: 2 },
  'bass-15mb': { shape: 'F', line: 4, octaves: -2 },
  'baritone-f': { shape: 'F', line: 3, octaves: 0 },
  subbass: { shape: 'F', line: 5, octaves: 0 },
  percussion: { shape: 'percussion', line: 3, octaves: 0 },
  invisible: { shape: 'G', line: 2, octaves: 0, hidden: true },
}

const SIGN_STEP: Readonly<Record<ClefShape, number>> = {
  G: 4 * 7 + 4,
  C: 4 * 7,
  F: 3 * 7 + 3,
  percussion: 4 * 7 + 6,
}

export function topLineStep(clef: Clef): number {
  const { shape, line, octaves } = CLEF_FORMS[clef]
  return SIGN_STEP[shape] + 2 * (5 - line) + 7 * octaves
}

export type BarClefs = Readonly<Partial<Record<Hand | number, Clef>>>
export type ClefsInForce = Readonly<Record<Hand, Clef>> & BarClefs

export const HOME_CLEF: Readonly<Record<Hand, Clef>> = { rh: 'treble', lh: 'bass' }

export function clefsInForce(bars: readonly { readonly clefs?: BarClefs }[]): ClefsInForce[] {
  let now: ClefsInForce = HOME_CLEF
  return bars.map((bar) => {
    if (bar.clefs) now = { ...now, ...bar.clefs }
    return now
  })
}
