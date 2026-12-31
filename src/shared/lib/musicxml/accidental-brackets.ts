import type { Courtesy } from '@piano/music'
import type { XmlElement } from './xml'

export const ACCIDENTAL_BRACKETS = [
  { courtesy: true, attribute: 'parentheses', museScore: '1' },
  { courtesy: 'square', attribute: 'bracket', museScore: '2' },
] as const satisfies readonly { courtesy: Courtesy; attribute: string; museScore: string }[]

export const bracketsWritten = (accidental: XmlElement | undefined) =>
  accidental?.attrs.cautionary === 'yes'
    ? undefined
    : ACCIDENTAL_BRACKETS.find(({ attribute }) => accidental?.attrs[attribute] === 'yes')

export const bracketsOf = (courtesy: Courtesy) =>
  ACCIDENTAL_BRACKETS.find((each) => each.courtesy === courtesy)
