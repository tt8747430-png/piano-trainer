import {
  ADDED_TONES,
  ALTERATIONS,
  partsOfKind,
  type AddedTone,
  type Alteration,
  type BuiltSize,
  type ChordKind,
  type ChordParts,
  type Seventh,
  type Triad,
} from '@/shared/lib/music'

export interface PartsParams {
  readonly triad: Triad
  readonly size: BuiltSize
  readonly seventh: Seventh
  readonly colour: string
}

const ALTERATION_PARAM: Readonly<Record<Alteration, string>> = {
  b5: 'b5',
  s5: '#5',
  b9: 'b9',
  s9: '#9',
  s11: '#11',
  b13: 'b13',
}
const ADDED_PARAM: Readonly<Record<AddedTone, string>> = {
  add2: '2',
  add4: '4',
  add6: '6',
  add9: '9',
  add11: '11',
  addS11: '#11',
  add13: '13',
}

export function readColour(
  value: unknown,
  size: BuiltSize,
): { added: AddedTone[]; alterations: Alteration[] } {
  const text = typeof value === 'number' ? String(value) : value
  const words = typeof text === 'string' ? text.split(',') : []
  const alterations = ALTERATIONS.filter(
    (each) => words.includes(ALTERATION_PARAM[each]) && (size > 5 || each === 'b5'),
  )
  const added = ADDED_TONES.filter(
    (tone) =>
      words.includes(ADDED_PARAM[tone]) && !(tone === 'addS11' && alterations.includes('s11')),
  )
  return { added, alterations }
}

export const partsParams = ({ added, alterations, ...parts }: ChordParts): PartsParams => ({
  ...parts,
  colour: [
    ...alterations.map((each) => ALTERATION_PARAM[each]),
    ...added.map((tone) => ADDED_PARAM[tone]),
  ].join(','),
})

export const qualityParams = (quality: ChordKind): PartsParams => partsParams(partsOfKind(quality))

export const partsFromParams = ({ colour, ...params }: PartsParams): ChordParts => ({
  ...params,
  ...readColour(colour, params.size),
})
