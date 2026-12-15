import type { Key } from './key'
import { pitchClassOf } from './note'
import { hasMinorThird, numeralChord, numeralText, type Numeral } from './numerals'

export const LEAD_INS = ['v', 'ii-v'] as const
export type LeadIn = (typeof LEAD_INS)[number]

function leadInto(chord: Numeral, lead: LeadIn, key: Key): Numeral[] {
  const minor = hasMinorThird(chord.quality)
  const home = chord.degree === 0 && chord.shift === 0 && minor === key.minor
  const of = home ? {} : { of: { degree: chord.degree, shift: chord.shift, minor } }
  const dominant: Numeral = { degree: 4, shift: 0, quality: 'maj', ...of }
  const two: Numeral = { degree: 1, shift: 0, quality: minor ? 'dim' : 'min', ...of }
  return lead === 'v' ? [dominant] : [two, dominant]
}

export function withLeadIns(numerals: readonly Numeral[], lead: LeadIn, key: Key): Numeral[] {
  const sound = (numeral: Numeral) =>
    `${pitchClassOf(numeralChord(numeral, key, 'triads').root)} ${hasMinorThird(numeral.quality)}`
  const played: Numeral[] = []
  numerals.forEach((chord, at) => {
    const before = numerals[at - 1]
    const held = before !== undefined && numeralText(before) === numeralText(chord)
    if (!chord.of && !held) {
      const leads = leadInto(chord, lead, key)
      const last = played.at(-1)
      const from = last ? leads.findLastIndex((leading) => sound(leading) === sound(last)) : -1
      played.push(...leads.slice(from + 1))
    }
    played.push(chord)
  })
  return played
}
