import { scaleFace, toneMark, type KeyMark, type KeyMarks } from '@piano/ui/music'
import {
  keyboardRange,
  keyScale,
  midi,
  PIANO,
  pitchClass,
  placeChord,
  placeScale,
  type KeyRange,
  type Midi,
  type PlacedTone,
  type SpelledNote,
  OCTAVE,
} from '@piano/music'
import { chordSounds, intervalSounds, walkSounds, type NoteSound } from '@/shared/lib/schedule'
import type { Asks } from './draw'
import { placedTriad } from './numeral-triad'
import type { CadenceVoicing } from './ladders/cadences'
import { dominantSeventh, type Question } from './round-machine'

const LINE_TEMPO = 200
const ROLE_TEMPO = 76

function placed(question: Question): readonly PlacedTone[] {
  switch (question.mode) {
    case 'build-chord':
    case 'name-chord':
    case 'chord-card':
      return placeChord(question.tones, { inversion: question.inversion ?? 0, bothHands: false }).rh
    case 'build-scale':
    case 'name-scale':
      return placeScale(question.root, question.kind)
    case 'chord-role':
      return placedTriad(question.numeral, question.key)
    case 'key-degrees':
      return placeScale(question.key.tonic, keyScale(question.key)).slice(0, -1)
    default:
      return []
  }
}

export function targetKeys(question: Question): Midi[] {
  switch (question.mode) {
    case 'name-interval':
    case 'build-interval':
    case 'interval-card':
      return [question.low, question.high]
    case 'name-scale':
      return [...question.keys]
    case 'chord-role':
      return [...question.chordKeys]
    case 'name-progression':
      return [...new Set(question.chordKeys.flat())]
    case 'name-cadence':
    case 'cadence-card':
      return []
    case 'read-note':
      return [question.key]
    case 'key-signature':
    case 'name-term':
      return []
    default:
      return placed(question).map((tone) => tone.midi)
  }
}

export function spelledTargets(question: Question): { midi: Midi; note: SpelledNote }[] {
  switch (question.mode) {
    case 'name-interval':
    case 'build-interval':
    case 'interval-card':
      return [
        { midi: question.low, note: question.lowNote },
        { midi: question.high, note: question.highNote },
      ]
    case 'read-note':
      return [{ midi: question.key, note: question.spelled }]
    default:
      return placed(question).map((key) => ({ midi: key.midi, note: key.tone.note }))
  }
}

export type DegreeName = (degree: string) => string

const asksScale = ({ mode }: Question): boolean =>
  mode === 'build-scale' || mode === 'name-scale' || mode === 'key-degrees'

const faceIn = (question: Question, { role }: PlacedTone['tone']) =>
  asksScale(question) ? scaleFace(role) : role

const degreeMark = (tone: PlacedTone['tone'], named: DegreeName): KeyMark =>
  toneMark({ ...tone, degree: named(tone.degree) }, scaleFace(tone.role))

export const playedMarks = (question: Question): Map<Midi, KeyMark> =>
  new Map(targetKeys(question).map((key) => [key, { tone: 'played' }]))

export function answerMarks(question: Question): Map<Midi, KeyMark> {
  if (
    question.mode === 'name-interval' ||
    question.mode === 'build-interval' ||
    question.mode === 'interval-card'
  ) {
    return new Map<Midi, KeyMark>([
      [question.low, { tone: 'lower', note: question.lowNote }],
      [question.high, { tone: 'scale', note: question.highNote }],
    ])
  }
  if (question.mode === 'name-progression') return new Map()
  const keys = placed(question)
  if (keys.length === 0) return playedMarks(question)
  return new Map(
    keys.map((key) => [key.midi, { tone: faceIn(question, key.tone), note: key.tone.note }]),
  )
}

const cadenceChords = (voicing: CadenceVoicing): Midi[][] =>
  [voicing.tonic, ...voicing.chords].map((chord) => chord.keys.map((key) => key.midi))

const cadenceOf = (question: Question): CadenceVoicing | undefined =>
  question.mode === 'name-cadence' || question.mode === 'cadence-card'
    ? question.voicing
    : question.mode === 'build-chord'
      ? question.cadence?.voicing
      : undefined

export function roundRange(asks: Asks, question: Question, least: KeyRange): KeyRange {
  const cadence = cadenceOf(question)
  return keyboardRange(
    [
      ...targetKeys(question),
      ...(asks.kind === 'notes' ? asks.notes.map((n) => n.key) : []),
      ...(cadence ? cadenceChords(cadence).flat() : []),
    ],
    least,
  )
}

export const heardFirst = (question: Question): boolean =>
  ((question.mode === 'name-chord' || question.mode === 'name-interval') && question.heard) ||
  question.mode === 'name-scale' ||
  question.mode === 'chord-role' ||
  question.mode === 'name-progression' ||
  (question.mode === 'name-cadence' && question.heard)

const line = (keys: readonly Midi[]) =>
  walkSounds(
    keys.map((key) => [key]),
    { arpeggio: false, tempo: LINE_TEMPO },
  )

export function roundSounds(question: Question): NoteSound[] {
  const cadence = cadenceOf(question)
  if (cadence) return walkSounds(cadenceChords(cadence), { arpeggio: false, tempo: ROLE_TEMPO })
  switch (question.mode) {
    case 'name-interval':
    case 'build-interval':
    case 'interval-card':
      return intervalSounds(question.low, question.high, question.way)
    case 'name-chord':
      return chordSounds(targetKeys(question), { arpeggio: question.arpeggio })
    case 'name-scale':
      return line(question.keys)
    case 'chord-role':
      return walkSounds([question.tonicKeys, question.chordKeys], {
        arpeggio: false,
        tempo: ROLE_TEMPO,
      })
    case 'name-progression':
      return walkSounds([question.tonicKeys, ...question.chordKeys], {
        arpeggio: false,
        tempo: ROLE_TEMPO,
      })
    case 'key-degrees':
      return line(targetKeys(question))
    case 'key-signature':
    case 'name-term':
      return []
    default:
      return chordSounds(targetKeys(question), { arpeggio: question.mode === 'build-scale' })
  }
}

interface AnswerKeys {
  readonly keys: readonly Midi[]
  readonly marks: KeyMarks
}

interface CheckedKeys {
  readonly marks: KeyMarks
  readonly wrong: ReadonlySet<Midi>
}

export function checkedKeys(
  chosen: readonly Midi[],
  answer: AnswerKeys,
): CheckedKeys & { readonly missing: KeyMarks } {
  const byNote = new Map(answer.keys.map((key) => [pitchClass(key), answer.marks.get(key)]))
  const marks = new Map<Midi, KeyMark>()
  const wrong = new Set<Midi>()
  for (const key of chosen) {
    const mark = byNote.get(pitchClass(key))
    if (mark) marks.set(key, mark)
    else wrong.add(key)
  }
  const played = new Set(chosen.map((key) => pitchClass(key)))
  const missing = new Map<Midi, KeyMark>()
  for (const [key, mark] of answer.marks)
    if (!played.has(pitchClass(key))) missing.set(key, { ...mark, state: 'missing' })
  return { marks, wrong, missing }
}

function degreeKeys(
  degrees: readonly PlacedTone[],
  selected: readonly Midi[],
  named: DegreeName,
): CheckedKeys {
  const marks = new Map<Midi, KeyMark>()
  const wrong = new Set<Midi>()
  selected.forEach((key, i) => {
    const degree = degrees[i]
    if (degree && pitchClass(key) === pitchClass(degree.midi)) {
      marks.set(key, degreeMark(degree.tone, named))
      return
    }
    marks.delete(key)
    wrong.add(key)
    if (degree)
      marks.set(degree.midi, {
        ...degreeMark(degree.tone, named),
        state: 'missing',
      })
  })
  return { marks, wrong }
}

function oneKey(
  selected: readonly Midi[],
  wanted: Midi,
  wantedNote: SpelledNote,
  given: KeyMarks,
): CheckedKeys {
  const mark: KeyMark = selected.includes(wanted)
    ? { tone: 'scale', text: '✓', note: wantedNote }
    : { tone: 'scale', note: wantedNote, state: 'missing' }
  return {
    marks: new Map([...given, [wanted, mark]]),
    wrong: new Set(selected.filter((key) => key !== wanted)),
  }
}

function octaveOfPlaying(keys: readonly Midi[], played: readonly Midi[], shown: KeyRange): number {
  const lowest = Math.min(...keys)
  const highest = Math.max(...keys)
  const shifts = [0, 1, -1, 2, -2, 3, -3, 4, -4]
    .map((octaves) => octaves * OCTAVE)
    .filter((shift) => lowest + shift >= shown.from && highest + shift <= shown.to)
  const shared = (shift: number) =>
    played.filter((key) => keys.some((own) => own + shift === key)).length
  return shifts.reduce((best, shift) => (shared(shift) > shared(best) ? shift : best), 0)
}

export function answerKeys(
  question: Question,
  selected: readonly Midi[],
  named: DegreeName,
  shown: KeyRange = PIANO,
): CheckedKeys {
  if (question.mode === 'read-note')
    return oneKey(selected, question.key, question.spelled, new Map())
  if (question.mode === 'build-interval')
    return oneKey(
      selected,
      question.high,
      question.highNote,
      new Map([[question.low, { tone: 'lower', note: question.lowNote }]]),
    )
  const keys = placed(question)
  if (question.mode === 'key-degrees') return degreeKeys(keys, selected, named)
  const answer = keys.map((key) => key.midi)
  const shift = octaveOfPlaying(answer, selected, shown)
  const seventh = dominantSeventh(question)
  const sevenths = selected.filter((key) => pitchClass(key) === seventh?.pitchClass)
  const asked = selected.filter((key) => !sevenths.includes(key))
  const { marks, wrong, missing } = checkedKeys(asked, {
    keys: answer.map((key) => midi(key + shift)),
    marks: new Map(
      keys.map((key) => [
        midi(key.midi + shift),
        asksScale(question) ? degreeMark(key.tone, named) : toneMark(key.tone),
      ]),
    ),
  })
  const added = seventh ? sevenths.map((key) => [key, toneMark(seventh)] as const) : []
  return { marks: new Map([...marks, ...added, ...missing]), wrong }
}
