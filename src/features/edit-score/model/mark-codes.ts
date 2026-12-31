import { spanStarting } from './spans'
import { notesOf } from './notes'
import type { EditorState } from './state'
import {
  expressionText,
  JAZZ_MARKS,
  PEDAL_CODES,
  pedalLevelCode,
  SIDE_PEDAL_CODES,
  qualifiedDynamic,
  TECHNIQUE_ARTICULATIONS,
  TECHNIQUE_CODES,
  type Arpeggio,
  type Articulation,
  type Ornament,
  type TrillAccidental,
  isBaroque,
  baroqueOrnament,
  type PlainOrnament,
} from '@piano/music'
import { markTick, marksForField, restForField } from './mark-place'

export const HOLD_CODES: Readonly<Record<string, Articulation>> = {
  fermata: 'fermata',
  'short fermata': 'fermata-short',
  'long fermata': 'fermata-long',
  'very short fermata': 'fermata-very-short',
  'very long fermata': 'fermata-very-long',
  'short henze fermata': 'fermata-short-henze',
  'long henze fermata': 'fermata-long-henze',
  curlew: 'curlew',
  breath: 'breath',
  ',': 'breath',
  'tick breath': 'breath-tick',
  'upbow breath': 'breath-upbow',
  'salzedo breath': 'breath-salzedo',
  caesura: 'caesura',
  '//': 'caesura',
  'thick caesura': 'caesura-thick',
  'short caesura': 'caesura-short',
  'curved caesura': 'caesura-curved',
  'stroke caesura': 'caesura-stroke',
}

const PLAIN_CODES: Readonly<Record<PlainOrnament, string>> = {
  trill: 'tr',
  mordent: 'mordent',
  'long-mordent': 'long mordent',
  'lower-mordent': 'lower mordent',
  turn: 'turn',
  'inverted-turn': 'inverted turn',
  'delayed-turn': 'delayed turn',
  'delayed-inverted-turn': 'delayed inverted turn',
  'slashed-turn': 'slashed turn',
  haydn: 'haydn',
  schleifer: 'schleifer',
  'tremolo-1': '/',
  'tremolo-2': '//',
  'tremolo-3': '///',
  'tremolo-4': '////',
  'tremolo-5': '/////',
  'buzz-roll': 'buzz',
}

export const ornamentCode = (ornament: Ornament): string =>
  isBaroque(ornament) ? baroqueOrnament(ornament).code : PLAIN_CODES[ornament]

export const TRILL_CODES: Readonly<Record<TrillAccidental, string>> = {
  sharp: '#',
  flat: 'b',
  natural: 'n',
}

const arpeggioCode = (arpeggio: Arpeggio): string =>
  arpeggio === true ? 'arp' : arpeggio === 'nonarp' ? 'nonarp' : `arp ${arpeggio}`

export function dynamicCode(state: EditorState): string {
  const marks = marksForField(state, 'dynamic')
  const start = marks?.dynamic
    ? [qualifiedDynamic(marks.dynamic, marks.dynamicQualifier), marks.dynamicWords]
        .filter(Boolean)
        .join(' ')
    : ''
  const at = restForField(state, 'dynamic') ? state.caret : markTick(state)
  if (at === null || state.layer === 'chords') return start
  const hairpin = spanStarting(state.draft, state.layer, 'hairpin', at)
  if (hairpin?.kind !== 'hairpin') return start
  const end = notesOf(state.draft, state.layer).find((n) => n.startTick === hairpin.to)
  const grows = hairpin.form === 'cresc'
  const vanishes = hairpin.niente ? 'n' : ''
  const from = start || (grows ? vanishes : '')
  const to = end?.marks?.dynamic ?? (grows ? '' : vanishes)
  return hairpin.words
    ? [from, grows ? 'cresc.' : 'dim.', to].filter(Boolean).join(' ')
    : `${from}${grows ? '<' : '>'}${to}`
}

export function holdsCode(state: EditorState): string {
  const codes = Object.entries(HOLD_CODES)
  for (const articulation of marksForField(state, 'holds')?.articulations ?? []) {
    const code = codes.find(([, each]) => each === articulation)?.[0]
    if (code !== undefined) return code
  }
  return ''
}

export function ornamentsCode(state: EditorState): string {
  const marks = marksForField(state)
  if (!marks) return ''
  const { ornament, trillAccidental } = marks
  if (ornament === 'trill' && trillAccidental) return `tr${TRILL_CODES[trillAccidental]}`
  if (ornament) return ornamentCode(ornament)
  if (marks.arpeggio !== undefined) return arpeggioCode(marks.arpeggio)
  if (marks.glissando) return marks.glissando === 'wavy' ? 'gliss wavy' : 'gliss'
  return JAZZ_MARKS.find((each) => marks.articulations?.includes(each)) ?? ''
}

export function techniquesCode(state: EditorState): string {
  const marks = marksForField(state, 'techniques')
  if (marks?.expression) return expressionText(marks)
  const at = restForField(state, 'techniques') ? state.caret : markTick(state)
  const pedal = state.draft.pedal.find((event) => event.tick === at)
  if (pedal?.pedal) return SIDE_PEDAL_CODES[pedal.pedal][pedal.kind === 'up' ? 'up' : 'down']
  if (pedal) return pedal.level ? pedalLevelCode(pedal.level) : PEDAL_CODES[pedal.kind]
  const articulation = TECHNIQUE_ARTICULATIONS.find((each) => marks?.articulations?.includes(each))
  return articulation ? TECHNIQUE_CODES[articulation] : ''
}

export function restWords(state: EditorState): readonly string[] {
  const marks = restForField(state, 'words')?.marks
  if (!marks) return []
  const { dynamic, dynamicQualifier, dynamicWords, expression, text, figures, numeral, nashville } =
    marks
  return [
    dynamic && qualifiedDynamic(dynamic, dynamicQualifier),
    dynamicWords,
    expression && expressionText(marks),
    text,
    figures,
    numeral,
    nashville,
  ].flatMap((said) => (said ? [said] : []))
}

export const octaveCode = (state: EditorState): string => marksForField(state)?.octave ?? ''
