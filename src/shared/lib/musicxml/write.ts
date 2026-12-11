import {
  CLEF_FORMS,
  EXPRESSION_TEXT,
  INK_HEX,
  isUprightExpression,
  expressionGlyph,
  keySignature,
  C_MAJOR,
  letterIndex,
  transposedKey,
  meterOf,
  meterSymbol,
  parseChordSymbol,
  rehearsalLetters,
  tempoMark,
  beatUnit,
  SWING_TEXT,
  TICKS_PER_BEAT,
  writtenOctave,
  type Articulation,
  type BracketLine,
  type Clef,
  type Jump,
  type Midi,
  type SpelledNote,
  type NoteLyrics,
  type NoteMarks,
  type Notehead,
  type QuarterTone,
  type Microtone,
  MICROTONE_CENTS,
  MICROTONE_SMUFL,
  type Pedal,
  type TempoUnit,
  type Tick,
  type TimeSignature,
  fermataOf,
  type Fermata,
  BAR_REPEATS,
  QUALIFIER_TEXT,
  qualifiesAfter,
  type Dynamic,
  type DynamicQualifier,
} from '@/shared/lib/music'
import {
  barStartOf,
  beamedStems,
  beamPlan,
  type NotationStyle,
  clefIn,
  respelledAccidentals,
  isSingleStaff,
  isUsualTuplet,
  NOTE_VALUES,
  ticksOf,
  type Measure,
  type Score,
  type ScoreEvent,
  type StaffId,
} from '@/shared/lib/notation'
import { harmonyXml, NO_CHORD_XML } from './harmony'
import { tag, text } from './xml'

export interface MusicXmlOptions {
  readonly title?: string
  readonly composer?: string
  readonly lyricist?: string
  readonly arranger?: string
  readonly translator?: string
  readonly rights?: string
  readonly source?: string
  readonly staffNames?: readonly (string | undefined)[]
  readonly pianoName?: string
  readonly pianoHidden?: boolean
  readonly headings?: readonly { readonly measure: number; readonly text: string }[]
  readonly lineStarts?: readonly number[]
  readonly style?: NotationStyle
  readonly appData?: string
  readonly software?: string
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
  }
}

const STAFF_TENTHS = 40

function defaultsOf(page: NonNullable<MusicXmlOptions['page']>): string {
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
      ),
  )
}

export const APP_FIELD = 'piano-trainer'

const TYPES: Readonly<Record<number, string>> = {
  0.5: 'breve',
  1: 'whole',
  2: 'half',
  4: 'quarter',
  8: 'eighth',
  16: '16th',
  32: '32nd',
  64: '64th',
}

const ARTICULATIONS: Readonly<Partial<Record<string, string>>> = {
  staccato: 'staccato',
  staccatissimo: 'staccatissimo',
  accent: 'accent',
  tenuto: 'tenuto',
  marcato: 'strong-accent',
  portato: 'detached-legato',
  breath: 'breath-mark',
  caesura: 'caesura',
  scoop: 'scoop',
  plop: 'plop',
  doit: 'doit',
  fall: 'falloff',
}

const TECHNICAL: Readonly<Partial<Record<string, string>>> = {
  upbow: 'up-bow',
  downbow: 'down-bow',
  stopped: 'stopped',
  open: 'open',
}

const FERMATA_XML: Readonly<Record<Fermata, string>> = {
  'fermata-short': 'angled',
  fermata: 'normal',
  'fermata-long': 'square',
}

const ORNAMENTS: Readonly<Record<string, string>> = {
  trill: '<trill-mark/>',
  mordent: '<inverted-mordent/>',
  'long-mordent': '<inverted-mordent long="yes"/>',
  'lower-mordent': '<mordent/>',
  turn: '<turn/>',
  'inverted-turn': '<inverted-turn/>',
  'tremolo-1': '<tremolo type="single">1</tremolo>',
  'tremolo-2': '<tremolo type="single">2</tremolo>',
  'tremolo-3': '<tremolo type="single">3</tremolo>',
  'tremolo-4': '<tremolo type="single">4</tremolo>',
  'tremolo-5': '<tremolo type="single">5</tremolo>',
  'buzz-roll': '<tremolo type="unmeasured">0</tremolo>',
}

export const JUMP_WORDS: Readonly<Record<Jump, { text: string; sound: Record<string, string> }>> = {
  dc: { text: 'D.C.', sound: { dacapo: 'yes' } },
  'dc-fine': { text: 'D.C. al Fine', sound: { dacapo: 'yes' } },
  'dc-coda': { text: 'D.C. al Coda', sound: { dacapo: 'yes' } },
  ds: { text: 'D.S.', sound: { dalsegno: 'segno' } },
  'ds-fine': { text: 'D.S. al Fine', sound: { dalsegno: 'segno' } },
  'ds-coda': { text: 'D.S. al Coda', sound: { dalsegno: 'segno' } },
}

const beatUnitXml = (unit: TempoUnit) =>
  text('beat-unit', TYPES[Number.parseInt(unit, 10)] ?? 'quarter') +
  (unit.endsWith('.') ? '<beat-unit-dot/>' : '')

function clefXml(clef: Clef, number?: number): string {
  const { shape, line, octaves } = CLEF_FORMS[clef]
  return tag(
    'clef',
    { number },
    text('sign', shape),
    text('line', line),
    octaves === 0 ? '' : text('clef-octave-change', octaves),
  )
}

interface Part {
  readonly id: string
  readonly staves: readonly StaffId[]
  readonly name: string
  readonly printed: boolean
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
  const parts: Part[] = [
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
  const partList = parts
    .map((part) =>
      tag(
        'score-part',
        { id: part.id },
        part.printed
          ? text('part-name', part.name)
          : tag('part-name', { 'print-object': 'no' }, escapeText(part.name)),
        part.staves.length > 1
          ? tag('score-instrument', { id: `${part.id}-I1` }, text('instrument-name', part.name)) +
              tag(
                'midi-instrument',
                { id: `${part.id}-I1` },
                text('midi-channel', 1),
                text('midi-program', 1),
              )
          : '',
      ),
    )
    .join('')
  const creators = [
    options.composer ? tag('creator', { type: 'composer' }, escapeText(options.composer)) : '',
    options.lyricist ? tag('creator', { type: 'lyricist' }, escapeText(options.lyricist)) : '',
    options.arranger ? tag('creator', { type: 'arranger' }, escapeText(options.arranger)) : '',
    options.translator
      ? tag('creator', { type: 'translator' }, escapeText(options.translator))
      : '',
    options.rights ? tag('rights', {}, escapeText(options.rights)) : '',
  ].join('')
  const identification = tag(
    'identification',
    {},
    creators,
    tag(
      'encoding',
      {},
      options.software ? text('software', options.software) : '',
      tag('supports', { element: 'accidental', type: 'yes' }),
      tag('supports', { element: 'beam', type: 'yes' }),
      stemsSet(score) ? '' : tag('supports', { element: 'stem', type: 'no' }),
    ),
    options.source ? tag('source', {}, escapeText(options.source)) : '',
    options.appData === undefined
      ? ''
      : tag(
          'miscellaneous',
          {},
          tag('miscellaneous-field', { name: APP_FIELD }, escapeText(options.appData)),
        ),
  )
  const body = parts.map((part, index) =>
    new PartWriter(score, part, index === 0, index === parts.length - 1, options).write(),
  )
  return [
    '<?xml version="1.0" encoding="UTF-8" standalone="no"?>',
    '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">',
    '<score-partwise version="4.0">',
    options.title ? tag('work', {}, text('work-title', options.title)) : '',
    options.title ? text('movement-title', options.title) : '',
    identification,
    options.page ? defaultsOf(options.page) : '',
    tag('part-list', {}, partList),
    ...body,
    '</score-partwise>',
    '',
  ].join('\n')
}

const escapeText = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const BRACKET_XML: Readonly<
  Record<BracketLine, { readonly type: string; readonly start: string; readonly stop: string }>
> = {
  bracket: { type: 'solid', start: 'down', stop: 'down' },
  'bracket-dashed': { type: 'dashed', start: 'down', stop: 'down' },
  'bracket-dotted': { type: 'dotted', start: 'down', stop: 'down' },
  line: { type: 'solid', start: 'none', stop: 'none' },
  'line-dashed': { type: 'dashed', start: 'none', stop: 'none' },
  'line-arrow': { type: 'solid', start: 'none', stop: 'arrow' },
  'line-dashed-arrow': { type: 'dashed', start: 'none', stop: 'arrow' },
  'line-wavy': { type: 'wavy', start: 'none', stop: 'none' },
  'trill-line': { type: 'wavy', start: 'none', stop: 'none' },
}

interface Open {
  slur: boolean
  hairpin: false | 'wedge' | 'dashes'
  octave: false | 8 | 15 | 22
  bracket?: BracketLine
  gliss?: boolean
  tremolo?: number
}

const HEAD_XML: Readonly<Record<Notehead, string>> = {
  cross: 'x',
  diamond: 'diamond',
  slash: 'slash',
  triangle: 'triangle',
  square: 'square',
  bracketed: 'normal',
}

class PartWriter {
  private readonly tied = new Map<StaffId, Map<number, Set<number>>>()
  private readonly carried = new Map<StaffId, Set<number>>()
  private readonly open = new Map<StaffId, Open>()
  private readonly held = new Map<number, number>()
  private readonly words = new Map<number, boolean>()
  private sung: string | undefined
  private readonly divisions: number
  private readonly rehearsals: ReadonlyMap<number, string>

  constructor(
    private readonly score: Score,
    private readonly part: Part,
    private readonly top: boolean,
    private readonly bottom: boolean,
    private readonly options: MusicXmlOptions,
  ) {
    this.divisions = ticksOf({ value: 4, dots: 0 }, score.meter)
    this.rehearsals = rehearsalLetters(score.measures)
  }

  write(): string {
    const pickup = this.isPickup()
    const measures = this.score.measures.map((measure, index) =>
      this.measure(measure, index, pickup ? index : index + 1),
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

  private staffNumber(staff: StaffId) {
    return this.part.staves.length > 1 ? this.part.staves.indexOf(staff) + 1 : undefined
  }

  private measure(measure: Measure, index: number, number: number): string {
    const out: string[] = []
    if (measure.pageBreak && index > 0) out.push(tag('print', { 'new-page': 'yes' }))
    else if (this.options.lineStarts?.includes(index) && index > 0)
      out.push(tag('print', { 'new-system': 'yes' }))
    const ending = this.score.measures[index - 1]?.ending
    const left = [
      measure.repeatStart ? tag('bar-style', {}, 'heavy-light') : '',
      measure.ending !== undefined && measure.ending !== ending
        ? tag('ending', { number: measure.ending, type: 'start' }, `${measure.ending}.`)
        : '',
      measure.repeatStart ? tag('repeat', { direction: 'forward' }) : '',
    ].join('')
    if (left) out.push(tag('barline', { location: 'left' }, left))
    out.push(this.attributes(measure, index))
    if (this.top) out.push(...this.headDirections(measure, index))
    const staves = this.part.staves
    const voices = staves.flatMap((staff, s) =>
      (measure.staves[staff] ?? []).map((voice, v) => ({
        staff,
        voice,
        number: s * 4 + (voice.voice ?? v + 1),
        first: v === 0,
      })),
    )
    const lowest = staves.at(-1)
    voices.forEach(({ staff, voice, number, first }, at) => {
      const pedal = this.bottom && staff === lowest && first
      out.push(...this.voice(voice.events, measure, staff, number, at === 0 && this.top, pedal))
      if (at < voices.length - 1) {
        const length = voice.events.reduce(
          (sum, event) => sum + ticksOf(event.duration, this.score.meter),
          0,
        )
        out.push(tag('backup', {}, text('duration', length)))
      }
    })
    if (this.top) out.push(...this.endDirections(measure))
    if (index === this.score.measures.length - 1) out.push(...this.closeAll())
    const next = this.score.measures[index + 1]
    const right = [
      measure.barline === 'repeat' || measure.barline === 'final'
        ? tag('bar-style', {}, 'light-heavy')
        : measure.barline === 'double'
          ? tag('bar-style', {}, 'light-light')
          : '',
      measure.barFermata ? tag('fermata', { type: 'upright' }, '') : '',
      measure.ending !== undefined && next?.ending !== measure.ending
        ? tag('ending', {
            number: measure.ending,
            type: measure.barline === 'repeat' ? 'stop' : 'discontinue',
          })
        : '',
      measure.barline === 'repeat'
        ? tag('repeat', { direction: 'backward', times: measure.times })
        : '',
    ].join('')
    if (right) out.push(tag('barline', { location: 'right' }, right))
    this.carryTies()
    return tag('measure', { number, ...(number === 0 ? { implicit: 'yes' } : {}) }, ...out)
  }

  private carryTies() {
    for (const [staff, voices] of this.tied) {
      this.carried.set(staff, new Set([...voices.values()].flatMap((open) => [...open])))
      voices.clear()
    }
  }

  private measureStyle(measure: Measure, index: number): string {
    const measures = this.score.measures
    const repeatOf = (at: number) => measures[at]?.barRepeat
    const ended = BAR_REPEATS.some((length) => repeatOf(index - length) === length)
    const styles = [
      ended && !measure.barRepeat ? tag('measure-repeat', { type: 'stop' }) : '',
      measure.barRepeat ? tag('measure-repeat', { type: 'start' }, String(measure.barRepeat)) : '',
      measure.multiRest ? text('multiple-rest', measure.multiRest) : '',
    ].filter(Boolean)
    return styles.length > 0 ? tag('measure-style', {}, ...styles) : ''
  }

  private shift(): number {
    const [staff] = this.part.staves
    return this.part.staves.length === 1 && staff !== undefined && isSingleStaff(staff)
      ? (this.score.transposed?.[staff] ?? 0)
      : 0
  }

  private transposeXml(): string {
    const shift = this.shift()
    if (shift === 0) return ''
    const within = ((shift % 12) + 12) % 12
    const octaves = (shift - within) / 12
    const steps = letterIndex(transposedKey(C_MAJOR, within).tonic.letter)
    return tag(
      'transpose',
      {},
      text('diatonic', -steps),
      text('chromatic', -within),
      octaves === 0 ? '' : text('octave-change', -octaves),
    )
  }

  private attributes(measure: Measure, index: number): string {
    const before = this.score.measures[index - 1]
    const style = this.measureStyle(measure, index)
    const keyOf = (m: Measure) => transposedKey(m.key ?? this.score.key, this.shift())
    const key = keyOf(measure)
    const keyXml =
      !before ||
      keySignature(keyOf(before)) !== keySignature(key) ||
      keyOf(before).minor !== key.minor
        ? tag(
            'key',
            {},
            text('fifths', keySignature(key)),
            text('mode', key.minor ? 'minor' : 'major'),
          )
        : ''
    const time = measure.time
    const timeChanged =
      !before || before.time.count !== time.count || before.time.unit !== time.unit
    const meter = meterOf(time.count, time.unit)
    const symbol = this.score.timeSymbol && meter ? meterSymbol(meter) : null
    const timeXml = timeChanged
      ? tag(
          'time',
          { symbol: symbol === 'common' ? 'common' : symbol === 'cut' ? 'cut' : undefined },
          text('beats', time.count),
          text('beat-type', time.unit),
        )
      : ''
    const clefs = this.part.staves
      .filter((staff) => !before || clefIn(before, staff) !== clefIn(measure, staff))
      .map((staff) => clefXml(clefIn(measure, staff), this.staffNumber(staff)))
      .join('')
    const hidden =
      !before && this.options.pianoHidden && this.part.staves.some((staff) => !isSingleStaff(staff))
        ? this.part.staves
            .map((_, s) => tag('staff-details', { number: s + 1, 'print-object': 'no' }))
            .join('')
        : ''
    if (!keyXml && !timeXml && !clefs && !style && before) return ''
    return tag(
      'attributes',
      {},
      before ? '' : text('divisions', this.divisions),
      keyXml,
      timeXml,
      !before && this.part.staves.length > 1 ? text('staves', this.part.staves.length) : '',
      clefs,
      hidden,
      before ? '' : this.transposeXml(),
      style,
    )
  }

  private headDirections(measure: Measure, index: number): string[] {
    const out: string[] = []
    const heading = this.options.headings?.find((each) => each.measure === index)
    if (heading) out.push(direction('above', tag('rehearsal', {}, escapeText(heading.text))))
    const letter = this.rehearsals.get(index)
    if (letter) out.push(direction('above', tag('rehearsal', { enclosure: 'square' }, letter)))
    if (measure.tempo !== undefined) {
      const unit = this.score.tempoUnit ?? beatUnit(this.score.meter)
      const mark = tempoMark(measure.tempo, unit, this.score.meter)
      const upTo = this.score.tempoTo
      const perMinute =
        upTo === undefined ? `${mark}` : `${mark}-${tempoMark(upTo, unit, this.score.meter)}`
      const quarters = (measure.tempo * TICKS_PER_BEAT) / this.divisions
      out.push(
        direction(
          'above',
          tag('metronome', {}, beatUnitXml(unit), text('per-minute', perMinute)),
          tag('sound', { tempo: round(quarters) }),
        ),
      )
    }
    if (measure.segno) out.push(direction('above', '<segno/>', tag('sound', { segno: 'segno' })))
    if (measure.coda) out.push(direction('above', '<coda/>', tag('sound', { coda: 'coda' })))
    return out
  }

  private endDirections(measure: Measure): string[] {
    const words = (value: string, sound: Record<string, string>) =>
      direction(
        'above',
        tag('words', { 'font-style': 'italic' }, escapeText(value)),
        tag('sound', sound),
      )
    return [
      measure.fine ? words('Fine', { fine: 'yes' }) : '',
      measure.toCoda ? words('To Coda', { tocoda: 'coda' }) : '',
      measure.jump ? words(JUMP_WORDS[measure.jump].text, JUMP_WORDS[measure.jump].sound) : '',
    ].filter(Boolean)
  }

  private closeAll(): string[] {
    const out: string[] = []
    for (const [staff, open] of this.open) {
      const number = this.staffNumber(staff)
      if (open.octave)
        out.push(
          direction(
            undefined,
            tag('octave-shift', { type: 'stop', size: open.octave }),
            staffXml(number),
          ),
        )
      if (open.hairpin) out.push(direction(undefined, hairpinStop(open.hairpin), staffXml(number)))
      if (open.bracket)
        out.push(
          direction(
            undefined,
            tag('bracket', { type: 'stop', number: 1, 'line-end': BRACKET_XML[open.bracket].stop }),
            staffXml(number),
          ),
        )
      open.octave = false
      open.hairpin = false
      open.bracket = undefined
    }
    return out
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
      this.score.meter,
      measure.time,
      barStartOf(measure, this.score.meter),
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
      if (!ratio || !group || isUsualTuplet(ratio, this.score.meter)) return undefined
      const whole = group.reduce(
        (sum, at) => sum + (events[at] ? ticksOf(events[at].duration, this.score.meter) : 0),
        0,
      )
      const unit = NOTE_VALUES.find(
        (value) => ticksOf({ value, dots: 0 }, this.score.meter) * ratio.numbase === whole,
      )
      return unit === undefined ? undefined : TYPES[unit]
    }
    const out: string[] = []
    const harmonies = chords ? [...measure.chords] : []
    const index = this.score.measures.indexOf(measure)
    const before = this.score.measures[index - 1]
    if (chords && measure.chords.length === 0 && before && before.chords.length > 0)
      out.push(NO_CHORD_XML)
    const whole = events.length === 1 && events[0]?.kind === 'rest'
    const pedals = pedal ? [...(measure.pedal ?? [])] : []
    const number = this.staffNumber(staff)
    const pedalsTo = (end: Tick, from: Tick) => {
      while (pedals[0] && pedals[0].tick < end) {
        const each = pedals.shift()
        if (each) out.push(pedalXml(each.kind, each.tick - from, number))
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
            parseChordSymbol(chord.symbol),
            Math.max(0, chord.tick - event.tick),
            chord.look,
          ),
        )
      }
      pedalsTo(event.tick + length, event.tick)
      out.push(
        ...this.event(event, staff, voice, length, {
          beam: beamOf(index),
          tuplet: tupletOf(index),
          normal: normalOf(index),
          whole,
        }),
      )
      at = event.tick + length
    })
    pedalsTo(Infinity, at)
    return out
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
      whole,
    }: {
      beam: string | undefined
      tuplet: 'start' | 'stop' | undefined
      normal: string | undefined
      whole: boolean
    },
  ): string[] {
    const number = this.staffNumber(staff)
    const key = `${staff} ${voice}`
    const voices = this.tied.get(staff) ?? new Map<number, Set<number>>()
    this.tied.set(staff, voices)
    const tied = voices.get(voice) ?? new Set<number>()
    voices.set(voice, tied)
    const carried = this.carried.get(staff) ?? new Set<number>()
    const type = TYPES[event.duration.value] ?? 'quarter'
    const dots = '<dot/>'.repeat(event.duration.dots)
    const tupletIn = event.duration.tuplet
    const modification = tupletIn
      ? tag(
          'time-modification',
          {},
          text('actual-notes', tupletIn.num),
          text('normal-notes', tupletIn.numbase),
          normal ? text('normal-type', normal) : '',
        )
      : ''
    if (event.kind === 'rest') {
      tied.clear()
      const measureRest = whole && !event.hidden
      return [
        tag(
          'note',
          { 'print-object': event.hidden ? 'no' : undefined },
          measureRest ? tag('rest', { measure: 'yes' }) : '<rest/>',
          text('duration', length),
          text('voice', voice),
          measureRest ? '' : text('type', type) + dots,
          modification,
          number === undefined ? '' : text('staff', number),
          tuplet
            ? tag(
                'notations',
                {},
                tag('tuplet', {
                  type: tuplet,
                  ...tupletShown(this.options.style, undefined, normal === undefined),
                }),
              )
            : '',
        ),
      ]
    }
    const marks = event.marks
    const fermata = fermataOf(marks?.articulations)
    const out: string[] = [...this.directions(marks, staff)]
    for (const grace of marks?.grace ?? [])
      out.push(
        tag(
          'note',
          {},
          tag('grace', grace.appoggiatura ? {} : { slash: 'yes' }),
          pitchXml(grace.midi, grace.spelled),
          text('voice', voice),
          text('type', 'eighth'),
          grace.spelled.accidental === 0 ? '' : accidentalXml(grace.spelled.accidental),
          number === undefined ? '' : text('staff', number),
        ),
      )
    const continued = event.notes.every(
      (written) => tied.has(written.midi) || carried.has(written.midi),
    )
    if (event.lyrics) this.sung ??= key
    const lyrics = event.lyrics
      ? this.lyrics(event.lyrics)
      : this.sung === key && !continued
        ? this.heldOn()
        : ''
    event.notes.forEach((written, i) => {
      const ends =
        tied.delete(written.midi) || carried.delete(written.midi) || marks?.tieIn === true
      if (written.tie) tied.add(written.midi)
      const first = i === 0
      const notations = [
        ends ? tag('tied', { type: 'stop' }) : '',
        written.tie
          ? tag('tied', {
              type: 'start',
              orientation: marks?.tieSide && (marks.tieSide === 'above' ? 'over' : 'under'),
              'line-type': marks?.tieDashed && 'dashed',
            })
          : '',
        marks?.laissezVibrer && !written.tie ? tag('tied', { type: 'let-ring' }) : '',
        first ? this.slurs(marks, staff, number) : '',
        first && tuplet
          ? tag('tuplet', {
              type: tuplet,
              ...tupletShown(this.options.style, marks, normal === undefined),
            })
          : '',
        first ? this.glissando(marks, staff, number) : '',
        first ? this.ornaments(marks, staff) : '',
        technicalXml(written.finger, first ? marks : undefined),
        first ? articulationsXml(marks) : '',
        first && fermata ? tag('fermata', { type: 'upright' }, FERMATA_XML[fermata]) : '',
        marks?.arpeggio
          ? marks.arpeggio === 'nonarp'
            ? '<non-arpeggiate type="bottom"/>'
            : marks.arpeggio === true
              ? '<arpeggiate/>'
              : `<arpeggiate direction="${marks.arpeggio}"/>`
          : '',
      ].join('')
      out.push(
        tag(
          'note',
          {
            'time-only': marks?.passes?.join(','),
            color: marks?.ink && INK_HEX[marks.ink],
            dynamics: marks?.mute ? '0' : undefined,
          },
          first ? '' : '<chord/>',
          pitchXml(written.midi, written.spelled, marks?.quarter, marks?.microtone),
          text('duration', length),
          ends ? tag('tie', { type: 'stop' }) : '',
          written.tie ? tag('tie', { type: 'start' }) : '',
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
            ? tag(
                'notehead',
                marks.head === 'bracketed' ? { parentheses: 'yes' } : {},
                HEAD_XML[marks.head],
              )
            : '',
          number === undefined ? '' : text('staff', number),
          first && beam ? tag('beam', { number: 1 }, beam) : '',
          notations ? tag('notations', {}, notations) : '',
          first ? lyrics : '',
        ),
      )
    })
    return out
  }

  private directions(marks: NoteMarks | undefined, staff: StaffId): string[] {
    const number = this.staffNumber(staff)
    const open = this.open.get(staff) ?? { slur: false, hairpin: false, octave: false }
    this.open.set(staff, open)
    const out: string[] = []
    const below = 'below'
    const size = marks?.octave?.startsWith('22') ? 22 : marks?.octave?.startsWith('15') ? 15 : 8
    if (open.octave && (marks?.octave === undefined || size !== open.octave)) {
      out.push(
        direction(
          undefined,
          tag('octave-shift', { type: 'stop', size: open.octave }),
          staffXml(number),
        ),
      )
      open.octave = false
    }
    if (open.bracket && marks?.bracket !== open.bracket) {
      out.push(
        direction(
          undefined,
          tag('bracket', { type: 'stop', number: 1, 'line-end': BRACKET_XML[open.bracket].stop }),
          staffXml(number),
        ),
      )
      open.bracket = undefined
    }
    if (marks?.bracket && !open.bracket) {
      out.push(
        direction(
          'above',
          tag('bracket', {
            type: 'start',
            number: 1,
            'line-end': BRACKET_XML[marks.bracket].start,
            'line-type': BRACKET_XML[marks.bracket].type,
          }),
          staffXml(number),
        ),
      )
      open.bracket = marks.bracket
    }
    if (marks?.octave && !open.octave) {
      const up = marks.octave.endsWith('a')
      out.push(
        direction(
          up ? 'above' : 'below',
          tag('octave-shift', { type: up ? 'down' : 'up', size }),
          staffXml(number),
        ),
      )
      open.octave = size
    }
    if (!marks) return out
    const shown = (kind: string) => {
      const by = marks.offsets?.[kind]
      const along = marks.shifts?.[kind]
      return {
        ...(along ? { 'relative-x': String(along * TENTHS_PER_HALF_SPACE) } : {}),
        ...(marks.hidden?.includes(kind) ? { 'print-object': 'no' } : {}),
        ...(by ? { 'relative-y': String(by * TENTHS_PER_HALF_SPACE) } : {}),
      }
    }
    if (marks.dynamic)
      out.push(
        direction(
          below,
          tag('dynamics', shown('dynamic'), dynamicsOf(marks.dynamic, marks.dynamicQualifier)),
          staffXml(number),
        ),
      )
    if (marks.hairpin) {
      if (open.hairpin) out.push(direction(below, hairpinStop(open.hairpin), staffXml(number)))
      if (marks.hairpin !== 'end' && marks.hairpinWords)
        out.push(
          direction(
            below,
            tag(
              'words',
              { 'font-style': 'italic' },
              `${marks.pocoAPoco ? 'poco a poco ' : ''}${marks.hairpin === 'cresc' ? 'cresc.' : 'dim.'}`,
            ),
            tag('direction-type', {}, tag('dashes', { type: 'start' })),
            staffXml(number),
          ),
        )
      else if (marks.hairpin !== 'end')
        out.push(
          direction(
            below,
            tag('wedge', {
              type: marks.hairpin === 'cresc' ? 'crescendo' : 'diminuendo',
              niente: marks.niente && 'yes',
            }),
            staffXml(number),
          ),
        )
      open.hairpin = marks.hairpin === 'end' ? false : marks.hairpinWords ? 'dashes' : 'wedge'
    }
    if (marks.tempo !== undefined) {
      const unit = this.score.tempoUnit ?? beatUnit(this.score.meter)
      const mark = tempoMark(marks.tempo, unit, this.score.meter)
      const said = marks.tempoWord
        ? tag(
            'direction-type',
            {},
            tag(
              'words',
              { 'font-weight': 'bold' },
              escapeText(marks.tempoWord[0]?.toUpperCase() + marks.tempoWord.slice(1)),
            ),
          )
        : ''
      out.push(
        tag(
          'direction',
          { placement: 'above' },
          said,
          marks.tempoWord && marks.tempoTextOnly
            ? ''
            : tag(
                'direction-type',
                {},
                tag('metronome', shown('tempo'), beatUnitXml(unit), text('per-minute', mark)),
              ),
          staffXml(number),
          tag('sound', { tempo: round((marks.tempo * TICKS_PER_BEAT) / this.divisions) }),
        ),
      )
    }
    if (marks.swing)
      out.push(
        direction(
          'above',
          tag('words', shown('swing'), escapeText(SWING_TEXT[marks.swing])),
          staffXml(number),
        ),
      )
    if (marks.text)
      out.push(
        direction(
          marks.textBelow ? 'below' : 'above',
          tag(
            'words',
            {
              ...shown('text'),
              ...(marks.textBox ? { enclosure: 'rectangle' } : {}),
              ...(marks.textBold ? { 'font-weight': 'bold' } : {}),
              ...(marks.textItalic ? { 'font-style': 'italic' } : {}),
              ...(marks.textUnderline ? { underline: 1 } : {}),
              ...(marks.textStrike ? { 'line-through': 1 } : {}),
            },
            escapeText(marks.text),
          ),
          staffXml(number),
        ),
      )
    if (marks.numeral)
      out.push(
        direction(
          'below',
          tag('words', shown('numeral'), escapeText(marks.numeral)),
          staffXml(number),
        ),
      )
    if (marks.nashville)
      out.push(
        direction(
          'below',
          tag('words', shown('nashville'), escapeText(marks.nashville)),
          staffXml(number),
        ),
      )
    const glyph = marks.expression && expressionGlyph(marks.expression)
    if (glyph)
      out.push(
        direction('above', tag('symbol', shown('expression'), escapeText(glyph)), staffXml(number)),
      )
    else if (marks.expression)
      out.push(
        direction(
          'above',
          tag(
            'words',
            {
              'font-style': isUprightExpression(marks.expression) ? 'normal' : 'italic',
              ...shown('expression'),
            },
            escapeText(EXPRESSION_TEXT[marks.expression]),
          ),
          staffXml(number),
        ),
      )
    return out
  }

  private ornaments(marks: NoteMarks | undefined, staff: StaffId): string {
    const open = this.open.get(staff)
    const stop = open?.tremolo ? tag('tremolo', { type: 'stop' }, String(open.tremolo)) : ''
    const strokes = marks?.twoNoteTremolo
    if (open) open.tremolo = strokes
    const inside = [
      marks?.ornament === 'trill' && marks.trillUpper
        ? tag('trill-mark', { 'start-note': 'upper' })
        : marks?.ornament
          ? (ORNAMENTS[marks.ornament] ?? '')
          : '',
      marks?.ornament === 'trill' && marks.trillAccidental
        ? tag('accidental-mark', { placement: 'above' }, marks.trillAccidental)
        : '',
      stop,
      strokes ? tag('tremolo', { type: 'start' }, String(strokes)) : '',
    ].join('')
    return inside ? tag('ornaments', {}, inside) : ''
  }

  private glissando(marks: NoteMarks | undefined, staff: StaffId, number: number | undefined) {
    const open = this.open.get(staff)
    if (!open) return ''
    const n = number ?? 1
    const stop = open.gliss ? tag('glissando', { type: 'stop', number: n }) : ''
    open.gliss = marks?.glissando === true
    const start = open.gliss
      ? tag('glissando', { type: 'start', number: n, 'line-type': 'wavy' })
      : ''
    return stop + start
  }

  private slurs(marks: NoteMarks | undefined, staff: StaffId, number: number | undefined): string {
    const open = this.open.get(staff)
    if (!open || !marks) return ''
    const out: string[] = []
    const n = number ?? 1
    if (marks.slurEnd && open.slur) {
      out.push(tag('slur', { type: 'stop', number: n }))
      open.slur = false
    }
    if (marks.slurStart) {
      const placement = marks.slurStart === true ? {} : { placement: marks.slurStart }
      const line = marks.slurDashed ? { 'line-type': 'dashed' } : {}
      out.push(tag('slur', { type: 'start', number: n, ...placement, ...line }))
      open.slur = true
    }
    return out.join('')
  }

  private lyrics(lyrics: NoteLyrics): string {
    const verses = Math.max(lyrics.length, ...[...this.held.keys()].map((verse) => verse + 1))
    return Array.from({ length: verses }, (_, verse) => {
      const syllable = lyrics[verse] ?? null
      if (!syllable) return this.extended(verse)
      const open = this.words.get(verse) ?? false
      this.words.set(verse, syllable.hyphen)
      this.held.set(verse, syllable.held)
      const syllabic = open
        ? syllable.hyphen
          ? 'middle'
          : 'end'
        : syllable.hyphen
          ? 'begin'
          : 'single'
      return tag(
        'lyric',
        {
          number: verse + 1,
          ...(this.options.style?.lyricsPlace === 'above' ? { placement: 'above' } : {}),
        },
        text('syllabic', syllabic),
        text('text', syllable.text),
        syllable.held > 0 ? tag('extend', { type: 'start' }) : '',
      )
    }).join('')
  }

  private heldOn(): string {
    return [...this.held.keys()].map((verse) => this.extended(verse)).join('')
  }

  private extended(verse: number): string {
    const left = this.held.get(verse) ?? 0
    if (left <= 0) return ''
    this.held.set(verse, left - 1)
    return tag(
      'lyric',
      { number: verse + 1 },
      tag('extend', { type: left === 1 ? 'stop' : 'continue' }),
    )
  }
}

const round = (value: number) => Math.round(value * 100) / 100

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
    ...(bracket === 'auto' ? {} : { bracket: bracket === 'always' ? 'yes' : 'no' }),
    'show-number': number === 'ratio' ? 'both' : number === 'none' ? 'none' : 'actual',
  }
}

const TENTHS_PER_HALF_SPACE = 5

const hairpinStop = (open: 'wedge' | 'dashes'): string =>
  tag(open === 'wedge' ? 'wedge' : 'dashes', { type: 'stop' })

function direction(
  placement: 'above' | 'below' | undefined,
  type: string,
  ...rest: string[]
): string {
  return tag('direction', { placement }, tag('direction-type', {}, type), ...rest)
}

function pedalXml(kind: Pedal, offset: Tick, staff: number | undefined): string {
  return direction(
    'below',
    tag('pedal', {
      type: kind === 'down' ? 'start' : kind === 'up' ? 'stop' : 'change',
      line: 'yes',
    }),
    offset === 0 ? '' : text('offset', offset),
    staffXml(staff),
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

const accidentalXml = (accidental: number, courtesy?: true, reminder?: true) =>
  courtesy
    ? tag(
        'accidental',
        reminder ? { cautionary: 'yes', parentheses: 'yes' } : { parentheses: 'yes' },
        ACCIDENTALS[accidental] ?? 'natural',
      )
    : text('accidental', ACCIDENTALS[accidental] ?? 'natural')

function technicalXml(finger: number | undefined, marks: NoteMarks | undefined): string {
  const written = [
    ...(finger === undefined ? [] : [text('fingering', finger)]),
    ...(marks?.articulations ?? []).flatMap((articulation) => {
      const name = TECHNICAL[articulation]
      return name ? [`<${name}/>`] : []
    }),
  ]
  return written.length > 0 ? tag('technical', {}, ...written) : ''
}

const CAESURA_XML: Readonly<Partial<Record<Articulation, string>>> = {
  'caesura-thick': 'thick',
  'caesura-short': 'short',
  'caesura-curved': 'curved',
  'caesura-stroke': 'single',
}

function articulationsXml(marks: NoteMarks | undefined): string {
  const written = (marks?.articulations ?? []).flatMap((articulation) => {
    const shape = CAESURA_XML[articulation]
    if (shape) return [text('caesura', shape)]
    const name = ARTICULATIONS[articulation]
    return name
      ? [marks?.articSide ? `<${name} placement="${marks.articSide}"/>` : `<${name}/>`]
      : []
  })
  return written.length > 0 ? tag('articulations', {}, ...written) : ''
}

function dynamicsOf(dynamic: Dynamic, qualifier: DynamicQualifier | undefined): string {
  if (!qualifier) return `<${dynamic}/>`
  const other = `<other-dynamics>${QUALIFIER_TEXT[qualifier]}</other-dynamics>`
  return qualifiesAfter(qualifier) ? `<${dynamic}/>${other}` : `${other}<${dynamic}/>`
}
