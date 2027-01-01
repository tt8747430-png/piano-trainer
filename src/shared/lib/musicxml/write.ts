import { hundredths } from '../hundredths'
import { transpositionXml } from './transposition'
import type { ScoreCredits } from './credits'
import { syllableXml } from './lyric-text'
import { bracketsOf } from './accidental-brackets'
import { fingeringXml } from './fingering-text'
import {
  LEVELS,
  CLEF_FORMS,
  INK_HEX,
  isUprightExpression,
  expressionGlyph,
  expressionText,
  keySignature,
  C_MAJOR,
  letterIndex,
  transposedKey,
  meterFigures,
  meterParts,
  meterOf,
  meterSymbol,
  parseChordSymbol,
  passageNumbers,
  tempoOfMark,
  beatUnit,
  SWING_TEXT,
  TICKS_PER_BEAT,
  writtenOctave,
  type BracketLine,
  type OctaveLine,
  type Clef,
  type Jump,
  JUMP_TEXT,
  type Midi,
  type SpelledNote,
  type NoteLyrics,
  type NoteMarks,
  type Ornament,
  type QuarterTone,
  type Microtone,
  MICROTONE_CENTS,
  MICROTONE_SMUFL,
  type PedalEvent,
  marksRange,
  tempoFlagsOf,
  tempoRange,
  type TempoChange,
  type TempoFlags,
  type TempoLook,
  type TempoUnit,
  type Tick,
  type TimeSignature,
  fermataOf,
  tremoloStrokes,
  BAR_REPEATS,
  endingLabel,
  endingList,
  QUALIFIER_TEXT,
  sameEnding,
  qualifiesAfter,
  type Dynamic,
  type DynamicQualifier,
  tempoTermOf,
  hairpinQualifier,
  numberFromPickup,
  hairpinWords,
  endStaffOf,
  endVoiceOf,
  voiceOf,
  sameTime,
  type Barline,
  spanReaches,
  isBaroque,
  baroqueOrnament,
  NOTE_VOICES,
  type NoteLineLook,
  type Courtesy,
  pitchClass,
  type Chord,
} from '@piano/music'
import {
  instrumentTransposition,
  writtenChord,
  writtenTransposition,
  beamedStems,
  beamPlan,
  type NotationStyle,
  clefIn,
  respelledAccidentals,
  isSingleStaff,
  isUsualTuplet,
  needsRatio,
  layerNumber,
  NOTE_VALUES,
  PIANO_STAVES,
  ticksOf,
  type Measure,
  type Score,
  type ScoreEvent,
  type ScoreVoice,
  type ScoreSpan,
  type StaffId,
  paragraphLook,
  runLook,
  STAFF_TEXT_POINTS,
  textSegments,
  type StyleLayers,
  type TextLook,
  meterOfTime,
  timeHiddenFrom,
  crossedStaff,
  type PedalLook,
  type WrittenNote,
  ownLyricsPlace,
  type LyricsPlace,
  spanOpens,
} from '@piano/music/notation'
import { harmonyXml, NO_CHORD_XML } from './harmony'
import { instrumentId } from './instrument-ids'
import { jazzOf, jazzXml } from './jazz-lines'
import {
  SOFTWARE,
  APP_FIELD,
  ARTICULATION_XML,
  CURVED_ARPEGGIO,
  COUNTED_BAR,
  LINE_WORDS_HALIGN,
  WEIGHTED_LINES,
  WORDED_LINE,
  CAESURA_XML,
  BREATH_XML,
  DAMPER_PERCENT,
  FERMATA_XML,
  FORTE_VELOCITY,
  NOTEHEAD_XML,
  ORNAMENT_XML,
  TECHNICAL_XML,
  TENTHS_PER_HALF_SPACE,
  typeOfValue,
} from './tables'
import { tag, text, type Attributes } from './xml'
import { figuredBassUnder } from './figured-bass'

interface MusicXmlInstrument {
  readonly name: string
  readonly change: string
  readonly program?: number
}

interface MusicXmlDoubling {
  readonly instruments: readonly MusicXmlInstrument[]
  readonly playing: readonly number[]
}

interface MusicXmlPart {
  readonly staves: readonly StaffId[]
  readonly name: string
  readonly doubling?: MusicXmlDoubling
}

interface MusicXmlGroup {
  readonly name?: string
  readonly from: number
  readonly to: number
}

export interface MusicXmlOptions extends ScoreCredits {
  readonly title?: string
  readonly staffNames?: readonly (string | undefined)[]
  readonly pianoName?: string
  readonly pianoHidden?: boolean
  readonly headings?: readonly { readonly measure: number; readonly text: string }[]
  readonly systemStarts?: readonly number[]
  readonly tempoLook?: TempoLook
  readonly style?: NotationStyle
  readonly styles?: StyleLayers
  readonly appData?: string
  readonly parts?: readonly MusicXmlPart[]
  readonly groups?: readonly MusicXmlGroup[]
  readonly page?: {
    readonly width: number
    readonly height: number
    readonly margins: {
      readonly top: number
      readonly bottom: number
      readonly left: number
      readonly right: number
    }
    readonly staffMm: number
    readonly dividers: 'none' | 'left' | 'both'
  }
}

const STAFF_TENTHS = 40

const dividersXml = (sides: NonNullable<MusicXmlOptions['page']>['dividers']): string =>
  sides === 'none'
    ? ''
    : tag(
        'system-layout',
        {},
        tag(
          'system-dividers',
          {},
          tag('left-divider', { 'print-object': 'yes' }) +
            tag('right-divider', { 'print-object': sides === 'both' ? 'yes' : 'no' }),
        ),
      )

function defaultsOf(page: MusicXmlOptions['page'], concert: boolean): string {
  if (!page) return concert ? tag('defaults', {}, '<concert-score/>') : ''
  const tenths = (mm: number) => String(Math.round((mm * STAFF_TENTHS) / page.staffMm))
  const margin = (side: 'top' | 'bottom' | 'left' | 'right') =>
    text(`${side}-margin`, tenths(page.margins[side]))
  return tag(
    'defaults',
    {},
    tag(
      'scaling',
      {},
      text('millimeters', String(page.staffMm)) + text('tenths', String(STAFF_TENTHS)),
    ) +
      (concert ? '<concert-score/>' : '') +
      tag(
        'page-layout',
        {},
        text('page-height', tenths(page.height)) +
          text('page-width', tenths(page.width)) +
          tag(
            'page-margins',
            { type: 'both' },
            margin('left') + margin('right') + margin('top') + margin('bottom'),
          ),
      ) +
      dividersXml(page.dividers),
  )
}

const jumpSound = (jump: Jump): Record<string, string> =>
  jump.startsWith('dc') ? { dacapo: 'yes' } : { dalsegno: 'segno' }

const beatUnitXml = (unit: TempoUnit) =>
  text(
    'beat-unit',
    unit === 'breve' ? unit : (typeOfValue.get(Number.parseInt(unit, 10)) ?? 'quarter'),
  ) + (unit.endsWith('.') ? '<beat-unit-dot/>' : '')

function tempoXml(
  words: string | undefined,
  unit: TempoUnit,
  marks: string,
  { approx, bracketed, wordOnly, hidden }: TempoFlags,
): string {
  const type = (inside: string) => tag('direction-type', {}, inside)
  const seen: Attributes = hidden ? { 'print-object': 'no' } : {}
  const said = words ? type(text('words', words, { 'font-weight': 'bold', ...seen })) : ''
  if (said && wordOnly) return said
  const about = approx ? type(text('words', 'c.', seen)) : ''
  const metronome = tag(
    'metronome',
    { ...seen, ...(bracketed ? { parentheses: 'yes' } : {}) },
    beatUnitXml(unit),
    text('per-minute', marks.replace('–', '-')),
  )
  return said + about + type(metronome)
}

function clefXml(clef: Clef, number?: number): string {
  const { shape, line, octaves, hidden } = CLEF_FORMS[clef]
  return tag(
    'clef',
    { number, 'print-object': hidden && 'no' },
    text('sign', shape),
    shape === 'percussion' ? '' : text('line', line),
    octaves === 0 ? '' : text('clef-octave-change', octaves),
  )
}

interface Part {
  readonly id: string
  readonly staves: readonly StaffId[]
  readonly name: string
  readonly printed: boolean
  readonly doubling?: MusicXmlDoubling
  readonly ossia?: true
}

const OSSIA_SIZE = 70

const hasOssia = (score: Score, staff: StaffId): boolean =>
  score.measures.some((measure) => measure.ossia?.[staff] !== undefined)

function ossiaScore(score: Score, staff: StaffId): Score {
  const { spans: _spans, ossiaSpans, ...rest } = score
  return {
    ...rest,
    ...(ossiaSpans ? { spans: ossiaSpans } : {}),
    measures: score.measures.map(({ labels: _labels, ossia, ...measure }) => {
      return { ...measure, staves: { treble: [], bass: [], [staff]: ossia?.[staff] ?? [] } }
    }),
  }
}

const ossiaPart = (part: Part, staff: StaffId): Part => ({
  id: `${part.id}-ossia-${staff}`,
  staves: [staff],
  name: 'Ossia',
  printed: false,
  ossia: true,
})

function scoreInstruments(part: Part): string {
  if (part.doubling)
    return part.doubling.instruments
      .map((instrument, at) =>
        tag(
          'score-instrument',
          { id: instrumentId(part.id, at) },
          text('instrument-name', instrument.name),
        ),
      )
      .concat(
        part.doubling.instruments.map((instrument, at) =>
          tag(
            'midi-instrument',
            { id: instrumentId(part.id, at) },
            text('midi-channel', at + 1),
            instrument.program === undefined ? '' : text('midi-program', instrument.program),
          ),
        ),
      )
      .join('')
  if (part.staves.length < 2) return ''
  return (
    tag('score-instrument', { id: instrumentId(part.id, 0) }, text('instrument-name', part.name)) +
    tag(
      'midi-instrument',
      { id: instrumentId(part.id, 0) },
      text('midi-channel', 1),
      text('midi-program', 1),
    )
  )
}

const stemsSet = (score: Score): boolean =>
  score.measures.some((measure) =>
    Object.values(measure.staves).some((voices) =>
      voices?.some((voice) =>
        voice.events.some((event) => event.kind === 'notes' && event.marks?.stem !== undefined),
      ),
    ),
  )

export function scoreToMusicXml(written: Score, options: MusicXmlOptions = {}): string {
  const score = options.style ? respelledAccidentals(written, options.style) : written
  const single = score.staves.filter(isSingleStaff)
  const piano = score.staves.filter((staff) => !isSingleStaff(staff))
  const first = score.measures[0] ?? {}
  const bassShaped = (staff: StaffId) => CLEF_FORMS[clefIn(first, staff)].shape === 'F'
  const nameAt = (place: number) => options.staffNames?.[place]
  const pairs = (place: number) => {
    const upper = single[place]
    const lower = single[place + 1]
    const name = nameAt(place)
    return (
      upper !== undefined &&
      lower !== undefined &&
      name !== undefined &&
      name !== '' &&
      nameAt(place + 1) === name &&
      !bassShaped(upper) &&
      bassShaped(lower)
    )
  }
  const singleParts = single.flatMap((staff, place) => {
    if (place > 0 && pairs(place - 1)) return []
    const lower = single[place + 1]
    const name = nameAt(place)
    return [
      {
        staves: pairs(place) && lower !== undefined ? [staff, lower] : [staff],
        name: name ?? '',
        printed: name !== undefined,
      },
    ]
  })
  const given = options.parts?.flatMap((part) => {
    const staves = score.staves.filter((staff) => part.staves.includes(staff))
    return staves.length > 0
      ? [
          {
            staves,
            name: part.name,
            printed: part.name !== '',
            ...(part.doubling ? { doubling: part.doubling } : {}),
          },
        ]
      : []
  })
  const parts: Part[] = given
    ? given.map((part, i) => ({ id: `P${i + 1}`, ...part }))
    : [
        ...singleParts.map((part, i) => ({ id: `P${i + 1}`, ...part })),
        ...(piano.length > 0
          ? [
              {
                id: `P${singleParts.length + 1}`,
                staves: piano,
                name: options.pianoName ?? '',
                printed: options.pianoName !== undefined && options.pianoName !== '',
              },
            ]
          : []),
      ]
  const groupTag = (number: number, type: 'start' | 'stop', name?: string) =>
    tag(
      'part-group',
      { type, number },
      type === 'start'
        ? (name ? text('group-name', name) : '') +
            text('group-symbol', 'bracket') +
            text('group-barline', 'yes')
        : '',
    )
  const groups = given ? (options.groups ?? []) : []
  const ossiaBeside = (part: Part, side: 'above' | 'below'): Part[] =>
    part.staves.flatMap((staff, at) =>
      (at === 0) === (side === 'above') && hasOssia(score, staff) ? [ossiaPart(part, staff)] : [],
    )
  const listed = (part: Part) =>
    tag('score-part', { id: part.id }, text('part-name', part.name, { 'print-object': 'no' }))
  const partList = parts
    .map(
      (part, at) =>
        ossiaBeside(part, 'above').map(listed).join('') +
        groups
          .flatMap((group, n) => (group.from === at ? [groupTag(n + 1, 'start', group.name)] : []))
          .join('') +
        tag(
          'score-part',
          { id: part.id },
          part.printed
            ? text('part-name', part.name)
            : text('part-name', part.name, { 'print-object': 'no' }),
          scoreInstruments(part),
        ) +
        groups.flatMap((group, n) => (group.to === at ? [groupTag(n + 1, 'stop')] : [])).join('') +
        ossiaBeside(part, 'below').map(listed).join(''),
    )
    .join('')
  const creators = [
    options.composer ? text('creator', options.composer, { type: 'composer' }) : '',
    options.lyricist ? text('creator', options.lyricist, { type: 'lyricist' }) : '',
    options.arranger ? text('creator', options.arranger, { type: 'arranger' }) : '',
    options.translator ? text('creator', options.translator, { type: 'translator' }) : '',
    options.rights ? text('rights', options.rights) : '',
  ].join('')
  const identification = tag(
    'identification',
    {},
    creators,
    tag(
      'encoding',
      {},
      text('software', SOFTWARE),
      tag('supports', { element: 'accidental', type: 'yes' }),
      tag('supports', { element: 'beam', type: 'yes' }),
      stemsSet(score) ? '' : tag('supports', { element: 'stem', type: 'no' }),
    ),
    options.source ? text('source', options.source) : '',
    options.appData === undefined
      ? ''
      : tag('miscellaneous', {}, text('miscellaneous-field', options.appData, { name: APP_FIELD })),
  )
  const ossias = (part: Part, side: 'above' | 'below') =>
    ossiaBeside(part, side).map((ossia) =>
      new PartWriter(ossia.staves.reduce(ossiaScore, score), ossia, false, false, options).write(),
    )
  const isPianoStaff = (staff: StaffId) => PIANO_STAVES.some((each) => each === staff)
  const pedalled = parts.find((part) => part.staves.some(isPianoStaff)) ?? parts.at(-1)
  const body = parts.flatMap((part, index) => [
    ...ossias(part, 'above'),
    new PartWriter(score, part, index === 0, part === pedalled, options).write(),
    ...ossias(part, 'below'),
  ])
  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="no"?>',
    '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">',
    '<score-partwise version="4.0">',
    options.title || options.opus
      ? tag(
          'work',
          {},
          options.opus ? text('work-number', options.opus) : '',
          options.title ? text('work-title', options.title) : '',
        )
      : '',
    options.movement || options.title
      ? text('movement-title', options.movement || options.title || '')
      : '',
    identification,
    defaultsOf(options.page, score.concert !== undefined),
    ...(options.subtitle ? firstPageCredits(options) : []),
    tag('part-list', {}, partList),
    ...body,
    '</score-partwise>',
    '',
  ].join('\n')
}

const firstPageCredits = (options: MusicXmlOptions): string[] =>
  (['title', 'subtitle', 'composer', 'lyricist', 'arranger'] as const).flatMap((type) => {
    const words = options[type]
    return words
      ? [tag('credit', { page: 1 }, text('credit-type', type), text('credit-words', words))]
      : []
  })

type DirectionLine = Exclude<BracketLine, 'trill-line'>

const BRACKET_XML: Readonly<
  Record<DirectionLine, { readonly type: string; readonly start: string; readonly stop: string }>
> = {
  bracket: { type: 'solid', start: 'down', stop: 'down' },
  'bracket-dashed': { type: 'dashed', start: 'down', stop: 'down' },
  'bracket-dotted': { type: 'dotted', start: 'down', stop: 'down' },
  'bracket-start': { type: 'solid', start: 'down', stop: 'none' },
  'bracket-end': { type: 'solid', start: 'none', stop: 'down' },
  line: { type: 'solid', start: 'none', stop: 'none' },
  'line-dashed': { type: 'dashed', start: 'none', stop: 'none' },
  'line-arrow': { type: 'solid', start: 'none', stop: 'arrow' },
  'line-dashed-arrow': { type: 'dashed', start: 'none', stop: 'arrow' },
  'line-wavy': { type: 'wavy', start: 'none', stop: 'none' },
  'line-thick': { type: 'solid', start: 'none', stop: 'none' },
  'line-widening': { type: 'solid', start: 'none', stop: 'none' },
  'line-narrowing': { type: 'solid', start: 'none', stop: 'none' },
}

const NOTE_LINE_XML: Readonly<Record<NoteLineLook, string>> = {
  solid: 'solid',
  dashed: 'dashed',
  arrow: 'solid',
  'dashed-arrow': 'dashed',
  wavy: 'wavy',
}

const octaveSize = (line: OctaveLine): 8 | 15 | 22 =>
  line.startsWith('22') ? 22 : line.startsWith('15') ? 15 : 8

interface Sung {
  readonly hyphen: boolean
  readonly held: number
}

interface Open {
  readonly staff: StaffId
  readonly voice: number
  octave?: OctaveLine
  bracket?: DirectionLine
  gliss?: boolean
  tremolo?: number
  trill?: true
}

type ScoreTie = Extract<ScoreSpan, { grace?: number }>

interface SpanEdge {
  readonly span: ScoreSpan
  readonly stop: boolean
  readonly offset: Tick
}

interface Layered {
  readonly number: number
  readonly event: ScoreEvent
  readonly length: Tick
}

const edgeKey = (voice: number, tick: Tick) => `${voice} ${tick}`

const slurCloses = (event: ScoreEvent, at: Tick): boolean =>
  event.kind === 'rest'
    ? event.tick === at
    : event.notes.some((n) => event.tick - (n.into ?? 0) === at && !n.tie)

const tieOpens = (event: ScoreEvent, { from, grace, pitch }: ScoreTie): boolean =>
  event.kind === 'notes' &&
  (grace === undefined
    ? event.notes.some((n) => n.midi === pitch && !n.tie && event.tick - (n.into ?? 0) === from)
    : spanOpens(event, from))

const tieCloses = (event: ScoreEvent, { to, pitch }: ScoreTie): boolean =>
  event.kind === 'notes' &&
  event.tick === to &&
  event.notes.some((n) => n.midi === pitch && !n.into)

function addEdge(edges: Map<string, SpanEdge[]>, key: string, edge: SpanEdge) {
  const there = edges.get(key)
  if (there) there.push(edge)
  else edges.set(key, [edge])
}

function eventsByVoice(
  score: Score,
  staves: readonly StaffId[],
): ReadonlyMap<StaffId, ReadonlyMap<number, readonly Layered[]>> {
  const indexed = new Map<StaffId, Map<number, Layered[]>>(
    staves.map((staff) => [staff, new Map()]),
  )
  for (const measure of score.measures)
    staves.forEach((staff, s) => {
      const voices = indexed.get(staff)
      measure.staves[staff]?.forEach((voice, v) => {
        const sings = voice.voice ?? 1
        const events = voices?.get(sings) ?? []
        voices?.set(sings, events)
        for (const event of voice.events)
          events.push({
            number: s * 4 + layerNumber(voice, v),
            event,
            length: ticksOf(event.duration, score.meter),
          })
      })
    })
  return indexed
}

function spanEdges(score: Score, staves: readonly StaffId[]): Map<string, SpanEdge[]> {
  const edges = new Map<string, SpanEdge[]>()
  const voices = eventsByVoice(score, staves)
  for (const span of score.spans ?? []) {
    if (!staves.includes(span.staff)) continue
    const events = voices.get(span.staff)?.get(voiceOf(span)) ?? []
    const around = (at: Tick) =>
      events.find(({ event, length }) => event.tick <= at && at < event.tick + length) ??
      events.findLast(({ event }) => event.tick <= at)
    if (span.kind === 'hairpin') {
      for (const stop of [false, true]) {
        const at = stop ? span.to : span.from
        const found = around(at)
        if (found)
          addEdge(edges, edgeKey(found.number, found.event.tick), {
            span,
            stop,
            offset: at - found.event.tick,
          })
      }
      continue
    }
    const crossing = endStaffOf(span)
    const endStaff = crossing ? crossedStaff(span.staff, crossing) : span.staff
    if (!staves.includes(endStaff)) continue
    const endVoices = voices.get(endStaff)
    const closing = endVoices?.get(endVoiceOf(span)) ?? []
    if (span.kind === 'tie') {
      const opened = events.find(({ event }) => tieOpens(event, span))
      const closed = closing.find(({ event }) => tieCloses(event, span))
      if (!opened || !closed) continue
      addEdge(edges, edgeKey(opened.number, opened.event.tick), { span, stop: false, offset: 0 })
      addEdge(edges, edgeKey(closed.number, closed.event.tick), { span, stop: true, offset: 0 })
      continue
    }
    const start =
      events.find(({ event }) => spanOpens(event, span.from)) ??
      events.find(({ event }) => event.tick >= span.from)
    const end =
      closing.find(({ event }) => slurCloses(event, span.to)) ??
      [...(endVoices ?? [])]
        .flatMap(([voice, others]) => (voice === endVoiceOf(span) ? [] : others))
        .find(({ event }) => event.kind !== 'rest' && slurCloses(event, span.to)) ??
      closing.findLast(({ event }) => event.tick <= span.to)
    if (!start || !end || !spanReaches(span, start.event.tick, end.event.tick)) continue
    addEdge(edges, edgeKey(start.number, start.event.tick), { span, stop: false, offset: 0 })
    addEdge(edges, edgeKey(end.number, end.event.tick), { span, stop: true, offset: 0 })
  }
  return edges
}

const tiesAt = (
  edges: readonly SpanEdge[],
  stop: boolean,
  pitch: Midi,
  grace?: number,
): readonly ScoreTie[] =>
  edges.flatMap(({ span, stop: closes }) =>
    span.kind === 'tie' &&
    closes === stop &&
    span.pitch === pitch &&
    (closes || span.grace === grace)
      ? [span]
      : [],
  )

const LINE_TIE = 1

const tiedStart = (
  side: 'above' | 'below' | undefined,
  dashed: boolean | undefined,
  number?: number,
): string =>
  tag('tied', {
    type: 'start',
    number,
    orientation: side && (side === 'above' ? 'over' : 'under'),
    'line-type': dashed ? 'dashed' : undefined,
  })

const crossingStarts = (ties: readonly ScoreTie[]): string =>
  ties.map(({ side, dashed }) => tiedStart(side, dashed, LINE_TIE)).join('')

function lowestFree(used: ReadonlyMap<ScoreSpan, number>): number {
  const taken = new Set(used.values())
  let number = 1
  while (taken.has(number)) number += 1
  return number
}

const writtenTimes = (measures: readonly Measure[]): readonly TimeSignature[] =>
  measures.reduce<TimeSignature[]>((times, measure) => {
    times.push((measure.irregular && times.at(-1)) || measure.time)
    return times
  }, [])

const BAR_STYLE: Readonly<Record<Barline, string>> = {
  repeat: 'light-heavy',
  final: 'light-heavy',
  double: 'light-light',
  dashed: 'dashed',
  dotted: 'dotted',
  heavy: 'heavy',
  heavyDouble: 'heavy-heavy',
  tick: 'tick',
  short: 'short',
  invisible: 'none',
}

const silentBar = (ticks: Tick): string =>
  tag(
    'note',
    { 'print-object': 'no' },
    tag('rest', { measure: 'yes' }),
    text('duration', ticks),
    text('voice', 1),
  )

function lyricsXml(
  lyrics: NoteLyrics,
  sung: Map<number, Sung>,
  place: LyricsPlace | undefined,
): string {
  const verses = Math.max(lyrics.length, ...[...sung.keys()].map((verse) => verse + 1))
  return Array.from({ length: verses }, (_, verse) => {
    const syllable = lyrics[verse]
    if (!syllable) return heldXml(verse, sung)
    const open = sung.get(verse)?.hyphen ?? false
    sung.set(verse, { hyphen: syllable.hyphen, held: syllable.held })
    return tag(
      'lyric',
      {
        number: verse + 1,
        ...(place === 'above' ? { placement: 'above' } : {}),
      },
      syllableXml(syllable, open),
      syllable.held > 0 ? tag('extend', { type: 'start' }) : '',
    )
  }).join('')
}

const heldOn = (sung: Map<number, Sung>): string =>
  [...sung.keys()].map((verse) => heldXml(verse, sung)).join('')

function heldXml(verse: number, sung: Map<number, Sung>): string {
  const last = sung.get(verse)
  if (!last || last.held <= 0) return ''
  sung.set(verse, { ...last, held: last.held - 1 })
  return tag(
    'lyric',
    { number: verse + 1 },
    tag('extend', { type: last.held === 1 ? 'stop' : 'continue' }),
  )
}

class PartWriter {
  private readonly tied = new Map<StaffId, Map<number, Set<number>>>()
  private readonly carried = new Map<StaffId, Map<number, Set<number>>>()
  private ending = new Map<number, Set<number>>()
  private readonly open = new Map<number, Open>()
  private readonly edges: ReadonlyMap<string, readonly SpanEdge[]>
  private readonly slurNumbers = new Map<ScoreSpan, number>()
  private readonly slurred = new Set<ScoreSpan>()
  private readonly wedgeNumbers = new Map<ScoreSpan, number>()
  private readonly sung = new Map<string, Map<number, Sung>>()
  private readonly divisions: number
  private readonly passages: ReadonlyMap<number, number>
  private readonly times: readonly TimeSignature[]
  private readonly hiddenTimes: readonly boolean[]

  private readonly score: Score
  private readonly part: Part
  private readonly top: boolean
  private readonly pedalled: boolean
  private readonly options: MusicXmlOptions

  constructor(score: Score, part: Part, top: boolean, pedalled: boolean, options: MusicXmlOptions) {
    this.score = score
    this.part = part
    this.top = top
    this.pedalled = pedalled
    this.options = options
    this.divisions = ticksOf({ value: 4, dots: 0 }, score.meter)
    this.passages = passageNumbers(score.measures)
    this.times = writtenTimes(score.measures)
    this.hiddenTimes = timeHiddenFrom(score)
    this.edges = spanEdges(score, part.staves)
  }

  write(): string {
    const pickup = this.isPickup()
    const measures = this.score.measures.map((measure, index) =>
      this.measure(measure, index, numberFromPickup(this.score.measures, index, pickup)),
    )
    return tag('part', { id: this.part.id }, ...measures)
  }

  private isPickup(): boolean {
    const first = this.score.measures[0]
    if (!first) return false
    return first.ticks < first.time.count * this.unitTicks(first.time)
  }

  private unitTicks(time: TimeSignature) {
    return ticksOf({ value: time.unit, dots: 0 }, this.score.meter)
  }

  private instrumentChange(measure: Measure, index: number): string[] {
    const doubling = this.part.doubling
    const now = doubling?.playing[index]
    if (!doubling || index === 0 || now === undefined || now === doubling.playing[index - 1])
      return []
    const label = measure.labels?.find(
      (each) => each.kind === 'instrument' && this.part.staves.includes(each.staff),
    )
    const offset = (label?.tick ?? measure.startTick) - measure.startTick
    return [
      direction(
        'above',
        text('words', doubling.instruments[now]?.change ?? ''),
        offset > 0 ? text('offset', offset) : '',
        tag('sound', {}, tag('instrument-change', { id: instrumentId(this.part.id, now) })),
      ),
    ]
  }

  private cueNames(measure: Measure): string[] {
    return (measure.labels ?? [])
      .filter((each) => each.kind === 'cue' && this.part.staves.includes(each.staff))
      .map(({ text: name, tick }) => {
        const offset = tick - measure.startTick
        return direction('above', text('words', name), offset > 0 ? text('offset', offset) : '')
      })
  }

  private instrumentOf(measure: Measure): string {
    const now = this.part.doubling?.playing[this.score.measures.indexOf(measure)]
    return now === undefined ? '' : tag('instrument', { id: instrumentId(this.part.id, now) })
  }

  private staffNumber(staff: StaffId) {
    return this.part.staves.length > 1 ? this.part.staves.indexOf(staff) + 1 : undefined
  }

  private midBarlines(
    { startTick, midBarlines = [] }: Measure,
    last: { readonly voice: ScoreVoice } | undefined,
  ): string[] {
    const written = last?.voice.events.at(-1)
    const end = written ? written.tick + ticksOf(written.duration, this.score.meter) : startTick
    return midBarlines.flatMap(({ at, barline }) => {
      const back = text('duration', end - startTick - at)
      return [
        tag('backup', {}, back),
        tag('barline', { location: 'middle' }, tag('bar-style', {}, BAR_STYLE[barline])),
        tag('forward', {}, back),
      ]
    })
  }

  private measure(measure: Measure, index: number, number: number): string {
    const out: string[] = []
    if (measure.frameBreak && index > 0) out.push(tag('print', { 'new-page': 'yes' }))
    else if (this.options.systemStarts?.includes(index) && index > 0)
      out.push(tag('print', { 'new-system': 'yes' }))
    const before = this.score.measures[index - 1]
    const left = [
      measure.repeatStart ? tag('bar-style', {}, 'heavy-light') : '',
      measure.ending !== undefined && !sameEnding(measure, before)
        ? text('ending', endingLabel(measure), { number: endingList(measure), type: 'start' })
        : '',
      measure.repeatStart ? tag('repeat', { direction: 'forward' }) : '',
    ].join('')
    if (left) out.push(tag('barline', { location: 'left' }, left))
    out.push(this.attributes(measure, index))
    if (this.top) out.push(...this.headDirections(measure, index))
    out.push(...this.instrumentChange(measure, index), ...this.cueNames(measure))
    const staves = this.part.staves
    const voices = staves.flatMap((staff, s) =>
      (measure.staves[staff] ?? []).map((voice, v) => ({
        staff,
        voice,
        number: s * 4 + layerNumber(voice, v),
        first: v === 0,
      })),
    )
    this.ending = this.tiesEnding(voices, measure)
    const lowest = staves.at(-1)
    voices.forEach(({ staff, voice, number, first }, at) => {
      const pedal = this.pedalled && staff === lowest && first
      out.push(...this.voice(voice.events, measure, staff, number, at === 0 && this.top, pedal))
      if (at < voices.length - 1) {
        const length = voice.events.reduce(
          (sum, event) => sum + ticksOf(event.duration, this.score.meter),
          0,
        )
        out.push(tag('backup', {}, text('duration', length)))
      }
    })
    if (measure.midBarlines && voices.length > 0)
      out.push(...this.midBarlines(measure, voices.at(-1)))
    if (this.part.ossia && voices.length === 0) out.push(silentBar(measure.ticks))
    if (this.top) out.push(...this.endDirections(measure))
    if (index === this.score.measures.length - 1) out.push(...this.closeAll())
    const next = this.score.measures[index + 1]
    const right = [
      measure.barline ? tag('bar-style', {}, BAR_STYLE[measure.barline]) : '',
      measure.barFermata ? tag('fermata', { type: 'upright' }, '') : '',
      measure.ending !== undefined && !sameEnding(next, measure)
        ? tag('ending', {
            number: endingList(measure),
            type: measure.barline === 'repeat' ? 'stop' : 'discontinue',
          })
        : '',
      measure.barline === 'repeat'
        ? tag('repeat', { direction: 'backward', times: measure.times })
        : '',
    ].join('')
    if (right) out.push(tag('barline', { location: 'right' }, right))
    this.carryTies()
    const implicit = number === 0 || measure.uncounted
    return tag('measure', { number, ...(implicit ? { implicit: 'yes' } : {}) }, ...out)
  }

  private tiesEnding(
    voices: readonly {
      staff: StaffId
      voice: ScoreVoice
      number: number
    }[],
    measure: Measure,
  ): Map<number, Set<number>> {
    const opening = new Map(
      voices.map(({ voice, number }) => {
        const first = voice.events[0]
        const keys =
          first?.kind === 'notes' && first.tick === measure.startTick
            ? first.notes.map((n) => n.midi)
            : []
        return [number, new Set<number>(keys)]
      }),
    )
    const ending = new Map<number, Set<number>>()
    for (const [staff, open] of this.carried)
      for (const [number, pitches] of open)
        for (const midi of pitches) {
          const own = opening.get(number)?.has(midi)
          const other = voices.find(
            (each) => each.staff === staff && opening.get(each.number)?.has(midi),
          )
          const to = own ? number : other?.number
          if (to !== undefined) ending.set(to, (ending.get(to) ?? new Set()).add(midi))
        }
    return ending
  }

  private carryTies() {
    for (const [staff, voices] of this.tied) {
      this.carried.set(staff, new Map([...voices].map(([voice, open]) => [voice, new Set(open)])))
      voices.clear()
    }
  }

  private measureStyle(measure: Measure, index: number): string {
    const measures = this.score.measures
    const repeatOf = (at: number) => measures[at]?.barRepeat
    const ended = BAR_REPEATS.some((length) => repeatOf(index - length) === length)
    return [
      ended && !measure.barRepeat ? tag('measure-repeat', { type: 'stop' }) : '',
      measure.barRepeat ? text('measure-repeat', measure.barRepeat, { type: 'start' }) : '',
      measure.multiRest ? text('multiple-rest', measure.multiRest) : '',
    ]
      .filter(Boolean)
      .map((style) => tag('measure-style', {}, style))
      .join('')
  }

  private shiftOf(of: typeof instrumentTransposition, measure: Measure): number {
    const [staff, more] = this.part.staves
    return staff === undefined || more !== undefined ? 0 : of(this.score, measure, staff)
  }

  private writtenChord(chord: Chord, measure: Measure): Chord {
    const [staff, more] = this.part.staves
    return staff === undefined || more !== undefined
      ? chord
      : writtenChord(this.score, measure, staff, chord)
  }

  private transposeXml(measure: Measure, before: Measure | undefined): string {
    const shift = this.shiftOf(instrumentTransposition, measure)
    const was = before ? this.shiftOf(instrumentTransposition, before) : 0
    if (shift === was) return ''
    const within = pitchClass(shift)
    const octaves = (shift - within) / 12
    const steps = letterIndex(transposedKey(C_MAJOR, within).tonic.letter)
    return transpositionXml(
      text('diatonic', -steps) +
        text('chromatic', -within) +
        (octaves === 0 ? '' : text('octave-change', -octaves)),
      this.score.concert !== undefined,
    )
  }

  private attributes(measure: Measure, index: number): string {
    const before = this.score.measures[index - 1]
    const style = this.measureStyle(measure, index)
    const keyOf = (m: Measure) =>
      transposedKey(m.key ?? this.score.key, this.shiftOf(writtenTransposition, m))
    const key = keyOf(measure)
    const keyXml =
      !before ||
      keySignature(keyOf(before)) !== keySignature(key) ||
      keyOf(before).minor !== key.minor ||
      keyOf(before).open !== key.open
        ? tag(
            'key',
            {},
            text('fifths', keySignature(key)),
            text('mode', key.open ? 'none' : (key.mode ?? (key.minor ? 'minor' : 'major'))),
          )
        : ''
    const time = this.times[index] ?? measure.time
    const timeBefore = this.times[index - 1]
    const timeChanged =
      !timeBefore ||
      !sameTime(timeBefore, time) ||
      timeBefore.grouping?.join('+') !== time.grouping?.join('+') ||
      measure.meterChange?.with !== undefined
    const meter = meterOf(time.count, time.unit)
    const symbol = measure.meterChange
      ? (measure.meterChange.symbol ?? null)
      : this.score.timeSymbol && meter
        ? meterSymbol(meter)
        : null
    const figures = time.grouping
      ? time.grouping.flatMap((beats) => [text('beats', beats), text('beat-type', time.unit)])
      : [text('beats', meterFigures(time)), text('beat-type', time.unit)]
    const others = (measure.meterChange?.with ?? []).flatMap((each) => {
      const parts = meterParts(each)
      return [text('beats', meterFigures(parts)), text('beat-type', parts.unit)]
    })
    const timeHidden = this.hiddenTimes[index] === true
    const cross = measure.meterChange?.hidden === 'x'
    const opensTime = timeHidden && (cross || !before || this.hiddenTimes[index - 1] !== true)
    const timeXml = timeHidden
      ? opensTime
        ? tag('time', {}, cross ? text('senza-misura', 'X') : tag('senza-misura', {}))
        : ''
      : timeChanged || (before !== undefined && this.hiddenTimes[index - 1] === true)
        ? tag(
            'time',
            {
              symbol: symbol === 'common' ? 'common' : symbol === 'cut' ? 'cut' : undefined,
              'print-object': measure.timeAnnounced ? 'no' : undefined,
            },
            ...figures,
            others.length > 0
              ? tag('interchangeable', {}, text('time-relation', 'space'), ...others)
              : '',
          )
        : ''
    const clefs = this.part.staves
      .filter((staff) => !before || clefIn(before, staff) !== clefIn(measure, staff))
      .map((staff) => clefXml(clefIn(measure, staff), this.staffNumber(staff)))
      .join('')
    const pianoHidden =
      this.options.pianoHidden === true && this.part.staves.some((staff) => !isSingleStaff(staff))
    const hides = (at: Measure, staff: StaffId) =>
      pianoHidden || at.absent?.includes(staff) === true
    const hidden = this.part.staves
      .flatMap((staff) => {
        const now = hides(measure, staff)
        const comes = !before && this.score.extras?.includes(staff) === true
        return !comes && now === (before !== undefined && hides(before, staff))
          ? []
          : [
              tag('staff-details', {
                number: this.staffNumber(staff),
                'print-object': now ? 'no' : 'yes',
              }),
            ]
      })
      .join('')
    const small =
      !before && this.part.ossia
        ? tag('staff-details', {}, text('staff-type', 'ossia'), text('staff-size', OSSIA_SIZE))
        : ''
    const transposeXml = this.transposeXml(measure, before)
    if (!keyXml && !timeXml && !clefs && !hidden && !style && !transposeXml && before) return ''
    return tag(
      'attributes',
      {},
      before ? '' : text('divisions', this.divisions),
      keyXml,
      timeXml,
      !before && this.part.staves.length > 1 ? text('staves', this.part.staves.length) : '',
      clefs,
      hidden,
      small,
      transposeXml,
      style,
    )
  }

  private headDirections(measure: Measure, index: number): string[] {
    const out: string[] = []
    const heading = this.options.headings?.find((each) => each.measure === index)
    if (heading) out.push(direction('above', text('rehearsal', heading.text)))
    if (measure.rehearsal)
      out.push(direction('above', text('rehearsal', measure.rehearsal, { enclosure: 'square' })))
    const passage = this.passages.get(index)
    if (passage !== undefined)
      out.push(direction('above', text('other-direction', `${COUNTED_BAR}${passage}`)))
    if (measure.tempo !== undefined) out.push(this.tempo(measure.tempo))
    for (const change of measure.tempoChanges ?? [])
      out.push(this.tempoChange(change, measure.time))
    if (measure.segno) out.push(direction('above', '<segno/>', tag('sound', { segno: 'segno' })))
    if (measure.coda) out.push(direction('above', '<coda/>', tag('sound', { coda: 'coda' })))
    return out
  }

  private tempoChange(change: TempoChange, time: TimeSignature): string {
    const meter = meterOfTime(time) ?? this.score.meter
    const unit = change.unit ?? beatUnit(meter)
    const beats = tempoOfMark(change.tempo, unit, meter)
    const said = change.text ?? (change.word && (tempoTermOf(change.word)?.text ?? change.word))
    return tag(
      'direction',
      { placement: 'above' },
      tempoXml(said, unit, marksRange(change.tempo, change.to), change),
      change.at ? text('offset', change.at) : '',
      tag('sound', { tempo: hundredths((beats * TICKS_PER_BEAT) / this.divisions) }),
    )
  }

  private endDirections(measure: Measure): string[] {
    const words = (value: string, sound: Record<string, string>) =>
      direction('above', text('words', value, { 'font-style': 'italic' }), tag('sound', sound))
    return [
      measure.fine ? words('Fine', { fine: 'yes' }) : '',
      measure.toCoda ? words('To Coda', { tocoda: 'coda' }) : '',
      measure.jump ? words(JUMP_TEXT[measure.jump], jumpSound(measure.jump)) : '',
    ].filter(Boolean)
  }

  private tempo(tempo: number): string {
    const { tempoUnit, tempoTo, tempoText, meter } = this.score
    const unit = tempoUnit ?? beatUnit(meter)
    return tag(
      'direction',
      { placement: 'above' },
      tempoXml(
        tempoText,
        unit,
        tempoRange(tempo, tempoTo, unit, meter),
        tempoFlagsOf(this.options.tempoLook ?? 'mark'),
      ),
      tag('sound', { tempo: hundredths((tempo * TICKS_PER_BEAT) / this.divisions) }),
    )
  }

  private closeAll(): string[] {
    const out: string[] = []
    for (const open of this.open.values()) {
      out.push(...this.closeLines(open, undefined))
    }
    return out
  }

  private styledWords(words: string, marks: NoteMarks, attrs: Attributes): string {
    const layers = this.options.styles ?? []
    const look = paragraphLook(marks.textStyle, layers)
    return textSegments(words, marks.textRuns)
      .map(({ text: piece, style }) =>
        text('words', piece, {
          ...attrs,
          ...(piece === piece.trim() ? {} : { 'xml:space': 'preserve' }),
          ...lookXml(style === undefined ? look : runLook(look, style, layers)),
        }),
      )
      .join('')
  }

  private placeOf(open: Open, offset: Tick = 0): string {
    return (
      (offset > 0 ? text('offset', offset) : '') +
      text('voice', open.voice) +
      staffXml(this.staffNumber(open.staff))
    )
  }

  private closeLines(open: Open, next: NoteMarks | undefined): string[] {
    const out: string[] = []
    if (open.octave && next?.octave !== open.octave) {
      out.push(
        direction(
          undefined,
          tag('octave-shift', { type: 'stop', size: octaveSize(open.octave) }),
          this.placeOf(open),
        ),
      )
      open.octave = undefined
    }
    if (open.bracket && next?.bracket !== open.bracket) {
      out.push(
        direction(
          undefined,
          tag('bracket', { type: 'stop', number: 1, 'line-end': BRACKET_XML[open.bracket].stop }),
          this.placeOf(open),
        ),
      )
      open.bracket = undefined
    }
    return out
  }

  private nextNoteMarks(from: number, staff: StaffId, voice: number): NoteMarks | undefined {
    const s = this.part.staves.indexOf(staff)
    for (const measure of this.score.measures.slice(from + 1)) {
      const layers = measure.staves[staff] ?? []
      const layer = layers.find((each, v) => s * 4 + layerNumber(each, v) === voice)
      const note = layer?.events.find((event) => event.kind === 'notes')
      if (note?.kind === 'notes') return note.marks
    }
    return undefined
  }

  private voice(
    events: readonly ScoreEvent[],
    measure: Measure,
    staff: StaffId,
    voice: number,
    chords: boolean,
    pedal = false,
  ): string[] {
    const { beams, tuplets } = beamPlan(
      events,
      measure,
      this.score.meter,
      this.options.style?.beams,
    )
    const beamOf = (index: number) => {
      const beam = beams.find((group) => group.includes(index))
      if (!beam) return undefined
      return beam[0] === index ? 'begin' : beam.at(-1) === index ? 'end' : 'continue'
    }
    const tupletOf = (index: number) => {
      const tuplet = tuplets.find((group) => group.includes(index))
      if (!tuplet || tuplet.length < 2) return undefined
      return tuplet[0] === index ? 'start' : tuplet.at(-1) === index ? 'stop' : undefined
    }
    const normalOf = (index: number) => {
      const ratio = events[index]?.duration.tuplet
      const group = tuplets.find((each) => each.includes(index))
      if (!ratio || !group || !needsRatio(ratio, this.score.meter)) return undefined
      const whole = group.reduce(
        (sum, at) => sum + (events[at] ? ticksOf(events[at].duration, this.score.meter) : 0),
        0,
      )
      const unit = NOTE_VALUES.find(
        (value) => ticksOf({ value, dots: 0 }, this.score.meter) * ratio.numbase === whole,
      )
      return unit === undefined ? undefined : typeOfValue.get(unit)
    }
    const out: string[] = []
    const harmonies = chords ? [...measure.chords] : []
    const index = this.score.measures.indexOf(measure)
    const before = this.score.measures[index - 1]
    const startsSilent = measure.chords[0]?.tick !== measure.startTick
    if (chords && startsSilent && before && before.chords.length > 0) out.push(NO_CHORD_XML)
    const whole = events.length === 1 && events[0]?.kind === 'rest'
    const pedals = pedal ? [...(measure.pedal ?? [])] : []
    const number = this.staffNumber(staff)
    const pedalsTo = (end: Tick, from: Tick) => {
      while (pedals[0] && pedals[0].tick < end) {
        const each = pedals.shift()
        if (each)
          out.push(
            pedalXml(each, each.tick - from, number, this.options.style?.pedalLook ?? 'signs'),
          )
      }
    }
    let at = measure.startTick
    beamedStems(events, beams).forEach((event, index) => {
      const length = ticksOf(event.duration, this.score.meter)
      while (harmonies[0] && harmonies[0].tick < event.tick + length) {
        const chord = harmonies.shift()
        if (!chord) break
        out.push(
          harmonyXml(
            this.writtenChord(parseChordSymbol(chord.symbol), measure),
            Math.max(0, chord.tick - event.tick),
            chord.look,
          ),
        )
      }
      pedalsTo(event.tick + length, event.tick)
      const nextMarks = () => {
        const next = events.slice(index + 1).find((each) => each.kind === 'notes')
        return next?.kind === 'notes'
          ? next.marks
          : this.nextNoteMarks(this.score.measures.indexOf(measure), staff, voice)
      }
      out.push(
        ...this.event(event, staff, voice, length, {
          beam: beamOf(index),
          tuplet: tupletOf(index),
          normal: normalOf(index),
          trillEnds: event.marks?.bracket === 'trill-line' && nextMarks()?.bracket !== 'trill-line',
          whole,
          opening: event.tick === measure.startTick,
          instrument: this.instrumentOf(measure),
        }),
      )
      const open = this.open.get(voice)
      if (event.kind === 'notes' && open && (open.octave || open.bracket))
        out.push(...this.closeLines(open, nextMarks()))
      at = event.tick + length
    })
    pedalsTo(Infinity, at)
    return out
  }

  private suspensionsOn(staff: StaffId, number: number) {
    const voice = number - this.part.staves.indexOf(staff) * 4
    return (this.score.suspensions ?? []).filter(
      (each) => each.staff === staff && voiceOf(each) === voice,
    )
  }

  private event(
    event: ScoreEvent,
    staff: StaffId,
    voice: number,
    length: number,
    {
      beam,
      tuplet,
      normal,
      trillEnds,
      whole,
      opening,
      instrument,
    }: {
      beam: string | undefined
      tuplet: 'start' | 'stop' | undefined
      normal: string | undefined
      trillEnds: boolean
      whole: boolean
      opening: boolean
      instrument: string
    },
  ): string[] {
    const number = this.staffNumber(staff)
    const key = `${staff} ${voice}`
    const voices = this.tied.get(staff) ?? new Map<number, Set<number>>()
    this.tied.set(staff, voices)
    const tied = voices.get(voice) ?? new Set<number>()
    voices.set(voice, tied)
    const carried = opening ? (this.ending.get(voice) ?? new Set<number>()) : new Set<number>()
    const type = typeOfValue.get(event.duration.value) ?? 'quarter'
    const dots = '<dot/>'.repeat(event.duration.dots)
    const tupletIn = event.duration.tuplet
    const usual = tupletIn === undefined || isUsualTuplet(tupletIn, this.score.meter)
    const modification = tupletIn
      ? tag(
          'time-modification',
          {},
          text('actual-notes', tupletIn.num),
          text('normal-notes', tupletIn.numbase),
          normal ? text('normal-type', normal) : '',
        )
      : ''
    const spanned = this.edges.get(edgeKey(voice, event.tick)) ?? []
    const wedges = this.wedges(spanned, this.openOf(staff, voice))
    const graceSlurs = (event.marks?.grace ?? []).map((_grace, i) =>
      this.slurStarts(spanned.filter(({ span }) => span.kind === 'slur' && span.grace === i)),
    )
    const slurs = this.slurs(spanned) + this.noteLines(spanned)
    if (event.kind === 'rest') {
      tied.clear()
      const measureRest = whole && !event.hidden
      const restFermata = fermataOf(event.marks?.articulations)
      const rested = [
        slurs,
        restFermata ? text('fermata', FERMATA_XML[restFermata], { type: 'upright' }) : '',
        tuplet
          ? tag('tuplet', { type: tuplet, ...tupletShown(this.options.style, undefined, usual) })
          : '',
      ].join('')
      return [
        ...this.directions(event.marks, this.openOf(staff, voice)),
        figuredBassUnder(event, length, this.suspensionsOn(staff, voice)),
        ...wedges,
        tag(
          'note',
          { 'print-object': event.hidden ? 'no' : undefined },
          measureRest ? tag('rest', { measure: 'yes' }) : '<rest/>',
          text('duration', length),
          text('voice', voice),
          measureRest ? '' : text('type', type) + dots,
          modification,
          number === undefined ? '' : text('staff', number),
          rested ? tag('notations', {}, rested) : '',
        ),
      ]
    }
    const marks = event.marks
    const ending = event.ends?.marks
    const fermata = fermataOf(ending?.articulations) ?? fermataOf(marks?.articulations)
    const open = this.openOf(staff, voice)
    const out: string[] = [
      ...this.directions(marks, open),
      ...(event.within ?? []).flatMap((held) =>
        this.beatDirections(held.marks, open, held.tick - event.tick),
      ),
      figuredBassUnder(event, length, this.suspensionsOn(staff, voice)),
      ...wedges,
    ]
    for (const [i, grace] of (marks?.grace ?? []).entries()) {
      const crossing = tiesAt(spanned, false, grace.midi, i)
      const notated = crossingStarts(crossing) + (graceSlurs[i] ?? '')
      out.push(
        tag(
          'note',
          {},
          tag('grace', grace.appoggiatura ? {} : { slash: 'yes' }),
          pitchXml(grace.midi, grace.spelled),
          crossing.length > 0 ? tag('tie', { type: 'start' }) : '',
          instrument,
          text('voice', voice),
          text('type', 'eighth'),
          grace.spelled.accidental === 0 ? '' : accidentalXml(grace.spelled.accidental),
          number === undefined ? '' : text('staff', number),
          notated ? tag('notations', {}, notated) : '',
        ),
      )
    }
    const struck = event.notes.findIndex(
      (written) => !tied.has(written.midi) && !carried.has(written.midi),
    )
    const continued = struck < 0
    const marked = Math.max(struck, 0)
    const ended = Math.max(
      event.notes.findIndex((written) => tied.has(written.midi) || carried.has(written.midi)),
      0,
    )
    const sung = this.sungBy(key)
    const lyrics = event.lyrics
      ? lyricsXml(event.lyrics, sung, this.lyricsPlace(staff, voice))
      : continued
        ? ''
        : heldOn(sung)
    event.notes.forEach((written, i) => {
      const ends =
        [tied.delete(written.midi), carried.delete(written.midi)].includes(true) ||
        marks?.tieIn === true
      const closing = tiesAt(spanned, true, written.midi).length > 0
      const crossing = tiesAt(spanned, false, written.midi)
      if (written.tie) tied.add(written.midi)
      const first = i === 0
      const notations = [
        ends ? tag('tied', { type: 'stop' }) : '',
        closing ? tag('tied', { type: 'stop', number: LINE_TIE }) : '',
        written.tie ? tiedStart(marks?.tieSide, marks?.tieDashed) : '',
        crossingStarts(crossing),
        marks?.laissezVibrer && !written.tie ? tag('tied', { type: 'let-ring' }) : '',
        first ? slurs : '',
        first && tuplet
          ? tag('tuplet', {
              type: tuplet,
              ...tupletShown(this.options.style, marks, usual),
            })
          : '',
        first ? this.glissando(marks?.glissando ?? ending?.glissando, open, voice) : '',
        i === marked ? this.ornaments(marks, open, trillEnds) : '',
        technicalXml(written, i === marked ? marks : undefined),
        i === marked ? articulationsXml(marks) : '',
        i === ended ? articulationsXml(ending) : '',
        first && fermata ? text('fermata', FERMATA_XML[fermata], { type: 'upright' }) : '',
        marks?.arpeggio
          ? marks.arpeggio === 'nonarp'
            ? '<non-arpeggiate type="bottom"/>'
            : marks.arpeggio === true
              ? '<arpeggiate/>'
              : marks.arpeggio === 'curved'
                ? `<arpeggiate/>${text('other-notation', CURVED_ARPEGGIO, { type: 'single' })}`
                : `<arpeggiate direction="${marks.arpeggio}"/>`
          : '',
        first && marks?.upright ? text('other-notation', marks.upright, { type: 'single' }) : '',
      ].join('')
      out.push(
        tag(
          'note',
          {
            'time-only': marks?.passes?.join(','),
            color: marks?.ink && INK_HEX[marks.ink],
            dynamics: marks?.mute
              ? '0'
              : marks?.velocity === undefined
                ? undefined
                : String(Math.round((marks.velocity / FORTE_VELOCITY) * 100)),
          },
          first ? '' : '<chord/>',
          pitchXml(written.midi, written.spelled, marks?.quarter, marks?.microtone),
          text('duration', length),
          ends || closing ? tag('tie', { type: 'stop' }) : '',
          written.tie || crossing.length > 0 ? tag('tie', { type: 'start' }) : '',
          instrument,
          text('voice', voice),
          tag('type', marks?.cue ? { size: 'cue' } : {}, type),
          dots,
          marks?.natural && Math.abs(written.spelled.accidental) === 1
            ? text('accidental', written.spelled.accidental > 0 ? 'natural-sharp' : 'natural-flat')
            : marks?.microtone
              ? tag('accidental', { smufl: MICROTONE_SMUFL[marks.microtone] }, 'other')
              : marks?.quarter
                ? text(
                    'accidental',
                    QUARTER_XML[written.spelled.accidental]?.[marks.quarter] ?? 'natural',
                  )
                : written.accidental === null
                  ? ''
                  : accidentalXml(written.accidental, written.courtesy, written.reminder),
          modification,
          marks?.slash === 'beat' || marks?.noStem
            ? text('stem', 'none')
            : marks?.stem
              ? text('stem', marks.stem)
              : '',
          marks?.slash ? text('notehead', 'slash') : '',
          marks?.noHead && !marks.slash ? text('notehead', 'none') : '',
          marks?.head && !marks.slash && !marks.noHead
            ? text(
                'notehead',
                NOTEHEAD_XML[marks.head],
                NOTEHEAD_XML[marks.head] === 'normal' ? { parentheses: 'yes' } : {},
              )
            : '',
          number === undefined ? '' : text('staff', number),
          first && beam ? tag('beam', { number: 1, fan: marks?.feather }, beam) : '',
          notations ? tag('notations', {}, notations) : '',
          first ? lyrics : '',
        ),
      )
    })
    return out
  }

  private openOf(staff: StaffId, voice: number): Open {
    const open = this.open.get(voice) ?? { staff, voice }
    this.open.set(voice, open)
    return open
  }

  private directions(marks: NoteMarks | undefined, open: Open): string[] {
    const out: string[] = [...this.closeLines(open, marks)]
    if (marks?.bracket && marks.bracket !== 'trill-line' && !open.bracket) {
      const named = marks.lineWords || WEIGHTED_LINES.some((line) => line === marks.bracket)
      out.push(
        direction(
          'above',
          (marks.lineWords
            ? `${text('words', marks.lineWords, { 'font-style': 'italic', halign: marks.lineWordsAt && LINE_WORDS_HALIGN[marks.lineWordsAt] })}</direction-type><direction-type>`
            : '') +
            tag('bracket', {
              type: 'start',
              number: 1,
              id: named
                ? `${marks.bracket}-${(this.namedLines += 1)}${marks.lineWords ? WORDED_LINE : ''}`
                : undefined,
              'line-end': BRACKET_XML[marks.bracket].start,
              'line-type': BRACKET_XML[marks.bracket].type,
            }),
          this.placeOf(open),
        ),
      )
      open.bracket = marks.bracket
    }
    if (marks?.octave && !open.octave) {
      const up = marks.octave.endsWith('a')
      out.push(
        direction(
          up ? 'above' : 'below',
          tag('octave-shift', { type: up ? 'down' : 'up', size: octaveSize(marks.octave) }),
          this.placeOf(open),
        ),
      )
      open.octave = marks.octave
    }
    return marks ? [...out, ...this.beatDirections(marks, open)] : out
  }

  private beatDirections(marks: NoteMarks, open: Open, offset: Tick = 0): string[] {
    const out: string[] = []
    const place = this.placeOf(open, offset)
    const shown = (kind: string) => {
      const by = marks.offset?.[kind]?.y
      const along = marks.offset?.[kind]?.x
      return {
        ...(along ? { 'relative-x': String(along * TENTHS_PER_HALF_SPACE) } : {}),
        ...(marks.hidden?.includes(kind) ? { 'print-object': 'no' } : {}),
        ...(by ? { 'relative-y': String(by * TENTHS_PER_HALF_SPACE) } : {}),
      }
    }
    const bracketed = (sign: '(' | ')') =>
      marks.dynamicEditorial ? tag('direction-type', {}, text('words', sign)) : ''
    const ownWords = marks.dynamicWords
      ? tag('direction-type', {}, text('words', marks.dynamicWords, { 'font-style': 'italic' }))
      : ''
    if (marks.dynamic)
      out.push(
        tag(
          'direction',
          { placement: 'below' },
          marks.dynamicWordsFirst ? ownWords : '',
          bracketed('('),
          tag(
            'direction-type',
            {},
            tag('dynamics', shown('dynamic'), dynamicsOf(marks.dynamic, marks.dynamicQualifier)),
          ),
          bracketed(')'),
          marks.dynamicWordsFirst ? '' : ownWords,
          place,
        ),
      )
    if (marks.tempoEquation)
      out.push(
        direction(
          'above',
          tag(
            'metronome',
            shown('tempoEquation'),
            beatUnitXml(marks.tempoEquation.from),
            beatUnitXml(marks.tempoEquation.to),
          ),
          place,
        ),
      )
    if (marks.swing)
      out.push(direction('above', text('words', SWING_TEXT[marks.swing], shown('swing')), place))
    if (marks.text)
      out.push(
        tag(
          'direction',
          {
            placement: marks.textBelow ? 'below' : 'above',
            system: marks.textSystem ? 'only-top' : undefined,
          },
          tag(
            'direction-type',
            {},
            this.styledWords(marks.text, marks, {
              ...shown('text'),
              ...(marks.textBox || paragraphLook(marks.textStyle, this.options.styles ?? []).border
                ? { enclosure: 'rectangle' }
                : {}),
            }),
          ),
          place,
        ),
      )
    if (marks.numeral)
      out.push(direction('below', text('words', marks.numeral, shown('numeral')), place))
    if (marks.nashville)
      out.push(direction('below', text('words', marks.nashville, shown('nashville')), place))
    const glyph = marks.expression && expressionGlyph(marks.expression)
    if (glyph) out.push(direction('above', text('symbol', glyph, shown('expression')), place))
    else if (marks.expression)
      out.push(
        direction(
          'above',
          text('words', expressionText(marks), {
            'font-style': isUprightExpression(marks.expression) ? 'normal' : 'italic',
            ...shown('expression'),
          }),
          place,
        ),
      )
    return out
  }

  private ornaments(marks: NoteMarks | undefined, open: Open, trillEnds: boolean): string {
    const stop = open.tremolo ? text('tremolo', open.tremolo, { type: 'stop' }) : ''
    const strokes = marks?.twoNoteTremolo
    open.tremolo = strokes
    const trilled = marks?.bracket === 'trill-line'
    const trillStarts = trilled && !open.trill
    open.trill = trilled && !trillEnds ? true : undefined
    const wavy = (type: 'start' | 'stop') => tag('wavy-line', { type, number: 1 })
    const inside = [
      marks?.ornament === 'trill' && marks.trillUpper
        ? tag('trill-mark', { 'start-note': 'upper' })
        : marks?.ornament
          ? ornamentXml(marks.ornament)
          : trillStarts
            ? tag('trill-mark')
            : '',
      marks?.ornament === 'trill' && marks.trillAccidental
        ? text('accidental-mark', marks.trillAccidental, { placement: 'above' })
        : '',
      trillStarts ? wavy('start') : '',
      trillEnds ? wavy('stop') : '',
      stop,
      strokes ? text('tremolo', strokes, { type: 'start' }) : '',
    ].join('')
    return inside ? tag('ornaments', {}, inside) : ''
  }

  private namedLines = 0

  private glissando(look: NoteMarks['glissando'], open: Open, voice: number) {
    const stop = open.gliss ? tag('glissando', { type: 'stop', number: voice }) : ''
    open.gliss = look !== undefined
    const start = look
      ? tag('glissando', {
          type: 'start',
          number: voice,
          'line-type': look === 'wavy' ? 'wavy' : 'solid',
        })
      : ''
    return stop + start
  }

  private readonly noteLineNumbers = new Map<ScoreSpan, number>()
  private readonly noteLineIds = new Map<ScoreSpan, string>()

  private noteLines(edges: readonly SpanEdge[]): string {
    return edges
      .toSorted((a, b) => Number(b.stop) - Number(a.stop))
      .map(({ span, stop }) => {
        if (span.kind !== 'noteLine') return ''
        const known = this.noteLineNumbers.get(span)
        const number = known ?? lowestFree(this.noteLineNumbers)
        const id = this.noteLineIds.get(span) ?? `note-line-${span.look}-${(this.namedLines += 1)}`
        this.noteLineIds.set(span, id)
        if (known) this.noteLineNumbers.delete(span)
        else this.noteLineNumbers.set(span, number)
        return tag('slide', {
          type: stop ? 'stop' : 'start',
          number,
          id: `${id}${stop ? '-end' : ''}`,
          'line-type': stop ? undefined : NOTE_LINE_XML[span.look],
          'print-object': !stop && span.hidden ? 'no' : undefined,
        })
      })
      .join('')
  }

  private slurs(edges: readonly SpanEdge[]): string {
    const out: string[] = []
    for (const { span, stop } of edges) {
      if (span.kind !== 'slur' || !stop) continue
      const number = this.slurNumbers.get(span) ?? lowestFree(this.slurNumbers)
      if (this.slurred.has(span)) this.slurNumbers.delete(span)
      else this.slurNumbers.set(span, number)
      const at = (span.offset?.slur?.y ?? 0) + (span.offset?.slurTail?.y ?? 0)
      out.push(
        tag('slur', {
          type: 'stop',
          number,
          'relative-y': tenths(at),
          'relative-x': tenths((span.offset?.slur?.x ?? 0) + (span.offset?.slurTail?.x ?? 0)),
        }),
      )
    }
    return out.join('') + this.slurStarts(edges)
  }

  private slurStarts(edges: readonly SpanEdge[]): string {
    const out: string[] = []
    for (const { span, stop } of edges) {
      if (span.kind !== 'slur' || stop || this.slurred.has(span)) continue
      this.slurred.add(span)
      const reserved = this.slurNumbers.get(span)
      const number = reserved ?? lowestFree(this.slurNumbers)
      if (reserved === undefined) this.slurNumbers.set(span, number)
      else this.slurNumbers.delete(span)
      out.push(
        tag('slur', {
          type: 'start',
          number,
          placement: span.side,
          'line-type': span.dashed && 'dashed',
          'print-object': span.hidden && 'no',
          'relative-y': tenths((span.offset?.slur?.y ?? 0) + (span.offset?.slurHead?.y ?? 0)),
          'relative-x': tenths((span.offset?.slur?.x ?? 0) + (span.offset?.slurHead?.x ?? 0)),
          'bezier-y': tenths(span.offset?.arch?.y),
        }),
      )
    }
    return out.join('')
  }

  private wedges(edges: readonly SpanEdge[], open: Open): string[] {
    const out: string[] = []
    const placed = (offset: Tick) => this.placeOf(open, offset)
    const ordered = edges
      .filter(({ span }) => span.kind === 'hairpin')
      .toSorted((a, b) => a.offset - b.offset || Number(b.stop) - Number(a.stop))
    for (const { span, stop, offset } of ordered) {
      if (span.kind !== 'hairpin') continue
      if (stop) {
        const number = this.wedgeNumbers.get(span)
        if (number === undefined) continue
        this.wedgeNumbers.delete(span)
        out.push(
          direction(
            'below',
            tag(span.words ? 'dashes' : 'wedge', {
              type: 'stop',
              number,
              niente: span.niente && !span.words && span.form === 'dim' ? 'yes' : undefined,
              'relative-y': tenths(span.offset?.hairpin?.y),
              'relative-x': tenths(span.offset?.hairpin?.x),
            }),
            placed(offset),
          ),
        )
        continue
      }
      const number = lowestFree(this.wedgeNumbers)
      this.wedgeNumbers.set(span, number)
      const qualifier = hairpinQualifier(span)
      if (span.words)
        out.push(
          direction(
            'below',
            text('words', hairpinWords(span), { 'font-style': 'italic' }),
            tag('direction-type', {}, tag('dashes', { type: 'start', number })),
            placed(offset),
          ),
        )
      else {
        if (qualifier)
          out.push(
            direction(
              'below',
              text('words', qualifier, { 'font-style': 'italic' }),
              placed(offset),
            ),
          )
        out.push(
          direction(
            'below',
            tag('wedge', {
              type: span.form === 'cresc' ? 'crescendo' : 'diminuendo',
              number,
              niente: span.niente && span.form === 'cresc' ? 'yes' : undefined,
              'print-object': span.hidden && 'no',
              'relative-y': tenths(span.offset?.hairpin?.y),
              'relative-x': tenths(span.offset?.hairpin?.x),
            }),
            placed(offset),
          ),
        )
      }
    }
    return out
  }

  private lyricsPlace(staff: StaffId, number: number): LyricsPlace | undefined {
    const { lyricsPlace, lyricsPlaces } = this.options.style ?? {}
    const voice = NOTE_VOICES[(number - 1) % NOTE_VOICES.length] ?? 1
    return ownLyricsPlace(lyricsPlaces, this.score, staff, voice) ?? lyricsPlace
  }

  private sungBy(key: string): Map<number, Sung> {
    const sung = this.sung.get(key) ?? new Map<number, Sung>()
    this.sung.set(key, sung)
    return sung
  }
}

const staffXml = (number: number | undefined) => (number === undefined ? '' : text('staff', number))

function tupletShown(
  style: NotationStyle | undefined,
  own: NoteMarks | undefined,
  usual: boolean,
): Record<string, string> {
  const number = own?.tupletNoNumber
    ? 'none'
    : style?.tupletNumber === undefined || style.tupletNumber === 'number'
      ? usual
        ? 'number'
        : 'ratio'
      : style.tupletNumber
  const bracket = own?.tupletNoBracket ? 'never' : (style?.tupletBracket ?? 'auto')
  return {
    ...(own?.tupletSide && { placement: own.tupletSide }),
    ...(bracket === 'auto' ? {} : { bracket: bracket === 'always' ? 'yes' : 'no' }),
    'show-number': number === 'ratio' ? 'both' : number === 'none' ? 'none' : 'actual',
  }
}

const JUSTIFY = { left: undefined, centre: 'center', right: 'right', outside: 'right' } as const

const lookXml = (look: TextLook) => ({
  ...(look.bold ? { 'font-weight': 'bold' } : {}),
  ...(look.italic ? { 'font-style': 'italic' } : {}),
  ...(look.underline ? { underline: 1 } : {}),
  ...(look.strikethrough ? { 'line-through': 1 } : {}),
  ...(look.size === STAFF_TEXT_POINTS ? {} : { 'font-size': look.size }),
  ...(JUSTIFY[look.align] ? { justify: JUSTIFY[look.align] } : {}),
})

function direction(
  placement: 'above' | 'below' | undefined,
  type: string,
  ...rest: string[]
): string {
  return tag('direction', { placement }, tag('direction-type', {}, type), ...rest)
}

const SOSTENUTO_NUMBER = 2

function pedalXml(
  { kind, level, pedal }: PedalEvent,
  offset: Tick,
  staff: number | undefined,
  look: PedalLook,
): string {
  if (pedal === 'una-corda')
    return direction(
      'below',
      text('words', kind === 'up' ? 'tre corde' : 'una corda'),
      offset === 0 ? '' : text('offset', offset),
      staffXml(staff),
      tag('sound', { 'soft-pedal': kind === 'up' ? 'no' : 'yes' }),
    )
  return direction(
    'below',
    tag('pedal', {
      number: pedal ? SOSTENUTO_NUMBER : undefined,
      type: kind === 'down' ? (pedal ? 'sostenuto' : 'start') : kind === 'up' ? 'stop' : 'change',
      line: look === 'signs' ? 'no' : 'yes',
      sign: 'yes',
    }),
    offset === 0 ? '' : text('offset', offset),
    staffXml(staff),
    level === undefined ? '' : tag('sound', { 'damper-pedal': level * DAMPER_PERCENT }),
  )
}

const SEMITONE_CENTS = 100
const ALTER_PLACES = 1e4

function pitchXml(
  midi: Midi,
  spelled: SpelledNote,
  quarter?: QuarterTone,
  microtone?: Microtone,
): string {
  const alter =
    Math.round(
      (spelled.accidental +
        (quarter ?? 0) / 2 +
        (microtone ? MICROTONE_CENTS[microtone] : 0) / SEMITONE_CENTS) *
        ALTER_PLACES,
    ) / ALTER_PLACES
  return tag(
    'pitch',
    {},
    text('step', spelled.letter),
    alter === 0 ? '' : text('alter', alter),
    text('octave', writtenOctave(midi, spelled)),
  )
}

const QUARTER_XML: Readonly<Record<number, Readonly<Record<QuarterTone, string>>>> = {
  [-2]: { 1: 'flat-flat-up', [-1]: 'flat-flat-down' },
  [-1]: { 1: 'flat-up', [-1]: 'three-quarters-flat' },
  0: { 1: 'quarter-sharp', [-1]: 'quarter-flat' },
  1: { 1: 'three-quarters-sharp', [-1]: 'sharp-down' },
  2: { 1: 'double-sharp-up', [-1]: 'double-sharp-down' },
}

const ACCIDENTALS: Readonly<Record<number, string>> = {
  [-3]: 'triple-flat',
  [-2]: 'flat-flat',
  [-1]: 'flat',
  0: 'natural',
  1: 'sharp',
  2: 'double-sharp',
  3: 'triple-sharp',
}

function accidentalXml(accidental: number, courtesy?: Courtesy, reminder?: true) {
  const brackets = courtesy && bracketsOf(courtesy)
  return text('accidental', ACCIDENTALS[accidental] ?? 'natural', {
    ...(brackets && reminder ? { cautionary: 'yes' } : {}),
    ...(brackets ? { [brackets.attribute]: 'yes' } : {}),
  })
}

function technicalXml({ finger, fingerMarks }: WrittenNote, marks: NoteMarks | undefined): string {
  const written = [
    ...(finger === undefined ? [] : fingeringXml(finger, fingerMarks)),
    ...(marks?.articulations ?? []).flatMap((articulation) => {
      const name = TECHNICAL_XML[articulation]
      return name ? [`<${name}/>`] : []
    }),
  ]
  return written.length > 0 ? tag('technical', {}, ...written) : ''
}

function ornamentXml(ornament: Ornament): string {
  if (ornament === 'long-mordent') return tag('inverted-mordent', { long: 'yes' })
  if (ornament === 'slashed-turn') return tag('turn', { slash: 'yes' })
  if (ornament === 'buzz-roll') return text('tremolo', 0, { type: 'unmeasured' })
  const strokes = tremoloStrokes(ornament)
  if (strokes) return text('tremolo', strokes, { type: 'single' })
  if (isBaroque(ornament)) return tag('other-ornament', { smufl: baroqueOrnament(ornament).glyph })
  const name = ORNAMENT_XML[ornament]
  return name ? tag(name) : ''
}

function articulationsXml(marks: NoteMarks | undefined): string {
  const written = (marks?.articulations ?? []).flatMap((articulation) => {
    const shape = CAESURA_XML[articulation]
    if (shape) return [text('caesura', shape)]
    const breath = BREATH_XML[articulation]
    if (breath) return [text('breath-mark', breath)]
    const jazz = jazzOf(articulation)
    if (jazz) return [jazzXml(jazz, marks?.articSide)]
    const name = ARTICULATION_XML[articulation]
    return name
      ? [marks?.articSide ? `<${name} placement="${marks.articSide}"/>` : `<${name}/>`]
      : []
  })
  return written.length > 0 ? tag('articulations', {}, ...written) : ''
}

const ELEMENT_DYNAMICS: ReadonlySet<Dynamic> = new Set<Dynamic>([
  ...LEVELS,
  'sf',
  'sfz',
  'sffz',
  'fz',
  'rf',
  'rfz',
  'sfp',
  'sfpp',
  'fp',
  'pf',
])

const tenths = (halfSpaces: number | undefined): string | undefined =>
  halfSpaces ? String(halfSpaces * TENTHS_PER_HALF_SPACE) : undefined

function dynamicsOf(dynamic: Dynamic, qualifier: DynamicQualifier | undefined): string {
  const sign = ELEMENT_DYNAMICS.has(dynamic)
    ? `<${dynamic}/>`
    : `<other-dynamics>${dynamic}</other-dynamics>`
  if (!qualifier) return sign
  const other = `<other-dynamics>${QUALIFIER_TEXT[qualifier]}</other-dynamics>`
  return qualifiesAfter(qualifier) ? `${sign}${other}` : `${other}${sign}`
}
