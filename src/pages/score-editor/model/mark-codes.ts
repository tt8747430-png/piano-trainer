import { notesOf, type EditorState } from '@/features/score-editor'
import {
  EXPRESSION_TEXT,
  JAZZ_MARKS,
  qualifiedDynamic,
  type Arpeggio,
  type Articulation,
  type Ornament,
  type TrillAccidental,
} from '@/shared/lib/music'
import { markTick, marksForField } from './mark-place'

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

export const ORNAMENT_CODES: Readonly<Record<Ornament, string>> = {
  trill: 'tr',
  mordent: 'mordent',
  'long-mordent': 'long mordent',
  'lower-mordent': 'lower mordent',
  turn: 'turn',
  'inverted-turn': 'inverted turn',
  'tremolo-1': '/',
  'tremolo-2': '//',
  'tremolo-3': '///',
  'tremolo-4': '////',
  'tremolo-5': '/////',
  'buzz-roll': 'buzz',
}

export const TRILL_CODES: Readonly<Record<TrillAccidental, string>> = {
  sharp: '#',
  flat: 'b',
  natural: 'n',
}

const arpeggioCode = (arpeggio: Arpeggio): string =>
  arpeggio === true ? 'arp' : arpeggio === 'nonarp' ? 'nonarp' : `arp ${arpeggio}`

const hairpinSign = (hairpin: string | undefined) =>
  hairpin === 'cresc' ? '<' : hairpin === 'dim' ? '>' : ''

export function dynamicCode(state: EditorState): string {
  const marks = marksForField(state)
  const start = marks?.dynamic ? qualifiedDynamic(marks.dynamic, marks.dynamicQualifier) : ''
  const sign = hairpinSign(marks?.hairpin)
  const at = markTick(state)
  if (sign === '' || at === null || state.layer === 'chords') return start
  const end = notesOf(state.draft, state.layer).find(
    (n) => n.startTick > at && n.marks?.hairpin === 'end',
  )
  return `${start}${sign}${end?.marks?.dynamic ?? ''}`
}

export function holdsCode(state: EditorState): string {
  const codes = Object.entries(HOLD_CODES)
  for (const articulation of marksForField(state)?.articulations ?? []) {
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
  if (ornament) return ORNAMENT_CODES[ornament]
  if (marks.arpeggio !== undefined) return arpeggioCode(marks.arpeggio)
  if (marks.glissando) return 'gliss'
  return JAZZ_MARKS.find((each) => marks.articulations?.includes(each)) ?? ''
}

const TECHNIQUE_ARTICULATIONS: Readonly<Partial<Record<Articulation, string>>> = {
  upbow: 'upbow',
  downbow: 'downbow',
  stopped: '+',
  open: 'o',
}

export function techniquesCode(state: EditorState): string {
  const marks = marksForField(state)
  if (marks?.expression) return EXPRESSION_TEXT[marks.expression]
  const at = markTick(state)
  const pedal = state.draft.pedal.find((event) => event.tick === at)
  if (pedal) return pedal.kind === 'down' ? 'ped' : pedal.kind === 'up' ? '*' : '^'
  const articulation = marks?.articulations?.find((each) => TECHNIQUE_ARTICULATIONS[each])
  return articulation ? (TECHNIQUE_ARTICULATIONS[articulation] ?? '') : ''
}

export const octaveCode = (state: EditorState): string => marksForField(state)?.octave ?? ''
