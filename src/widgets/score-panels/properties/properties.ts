import { hundredths } from '@/shared/lib'
import { isOneOf } from '@piano/ui/lib'
import type { PlacedNote } from '@piano/music/arrangement'
import type { ParseKeys, TFunction } from 'i18next'
import {
  beamedAs,
  beamMarked,
  chosenLine,
  chosenSpans,
  chosenTick,
  flagApplies,
  flaggedAs,
  isMarkIn,
  markAlone,
  markFlaggable,
  markMoved,
  markOffsetOf,
  markPlacement,
  movedLocally,
  nudgeable,
  SPAN_FLAGS,
  spanFlagApplies,
  spanFlaggedAs,
  spellNotesAcross,
  tempoChangeAt,
  type AnswerPart,
  type EditorAction,
  type EditorState,
  type NoteFlag,
  type SpanFlag,
  isChorus,
} from '@/features/edit-score'

import { movesTempo } from '@/shared/lib/schedule'
import {
  expressionsIn,
  fermataOf,
  FERMATA_HOLDS,
  FINAL_SPEEDS,
  INKS,
  LINE_WORDS_PLACES,
  MARK_SIZES,
  NOTE_LEVELS,
  NOTEHEADS,
  TRILL_ACCIDENTALS,
  type NoteMarks,
  FINGER_LOOKS,
  SUBSTITUTION_DELAYS,
  TICKS_PER_BEAT,
  type TempoFlag,
  BEAM_MARKS,
  isSpanKind,
} from '@piano/music'

export const PROPERTY_GROUPS = [
  'common',
  'notes',
  'accidentals',
  'beams',
  'fingering',
  'tuplets',
  'dynamics',
  'slurs',
  'ties',
  'trills',
  'lines',
  'tempo',
  'pause',
] as const

type PropertyGroup = (typeof PROPERTY_GROUPS)[number]

export interface Property {
  readonly id: string
  readonly group: PropertyGroup
  readonly label: string
  readonly active: boolean
  readonly clear: EditorAction
  readonly shown?: boolean
  readonly pick?: {
    readonly standard?: string
    readonly value: string | null
    readonly options: readonly {
      readonly value: string
      readonly label: string
      readonly act: EditorAction
    }[]
  }
  readonly offset?: {
    readonly said: string
    readonly acts: readonly { readonly label: string; readonly act: EditorAction }[]
  }
}

const MARK_GROUPS: Readonly<Record<string, PropertyGroup>> = {
  dynamic: 'dynamics',
  hairpin: 'dynamics',
  slur: 'slurs',
  tempo: 'tempo',
  expression: 'tempo',
  ornament: 'trills',
}

const SPAN_GROUPS = { slur: 'slurs', tie: 'ties', hairpin: 'dynamics' } as const

const isTie = (kind: string): boolean => kind.startsWith('tie')

const groupOfMark = (kind: string): PropertyGroup | undefined =>
  kind.startsWith('fermata') ? 'pause' : isTie(kind) ? 'ties' : MARK_GROUPS[kind]

const WORDED: ReadonlySet<string> = new Set(['dynamic', 'text', 'expression'])

const ON_EVERY_NOTE: readonly PropertyGroup[] = [
  'common',
  'notes',
  'accidentals',
  'beams',
  'fingering',
  'tuplets',
  'ties',
]

const FEATHERS = ['featherAccel', 'featherRit'] as const

const TEMPO_EXPRESSIONS: ReadonlySet<string> = new Set(expressionsIn('tempo'))

const groupsOf = (marks: NoteMarks | undefined): ReadonlySet<PropertyGroup> =>
  new Set([
    ...ON_EVERY_NOTE,
    ...(marks?.dynamic ? (['dynamics'] as const) : []),
    ...(marks?.ornament === 'trill' ? (['trills'] as const) : []),
    ...(marks?.expression && TEMPO_EXPRESSIONS.has(marks.expression) ? (['tempo'] as const) : []),
    ...(fermataOf(marks?.articulations) ? (['pause'] as const) : []),
  ])

const ofSpans = isOneOf(SPAN_FLAGS)

const tempoHere = (state: EditorState) => tempoChangeAt(state.draft, chosenTick(state))

function sharedGroups(state: EditorState): ReadonlySet<PropertyGroup> {
  const onNotes = spellNotesAcross(state).map((n) => groupsOf(n.marks))
  return new Set([
    ...PROPERTY_GROUPS.filter((group) => onNotes.every((groups) => groups.has(group))),
    ...chosenSpans(state).flatMap((span) =>
      span.kind === 'noteLine' ? [] : [SPAN_GROUPS[span.kind]],
    ),
    ...(tempoHere(state) ? (['tempo'] as const) : []),
  ])
}

const answered =
  (part: AnswerPart) =>
  (n: PlacedNote): boolean =>
    (n.marks?.answers ?? []).includes(part)

const sung = (n: PlacedNote): boolean => (n.lyrics ?? []).some(Boolean)

const inSpaces = (value: number) => String(hundredths(value))

function markProperties(state: EditorState, t: TFunction<'editor'>): readonly Property[] {
  const { draft, mark, layoutRef } = state
  if (!mark) return []
  const marks = [mark, ...state.moreMarks]
  const local = marks.some((each) => movedLocally(draft, each, layoutRef))
  const { x, y } = markOffsetOf(draft, mark, layoutRef)
  const together = marks.every((each) => {
    const own = markOffsetOf(draft, each, layoutRef)
    return own.x === x && own.y === y
  })
  const common = 'common'
  const line = chosenLine(state)
  return [
    {
      id: 'placement',
      group: common,
      shown: mark.curve !== undefined || mark.kind === 'slur' || isTie(mark.kind),
      label: t('properties.placement'),
      active: marks.some((each) => markPlacement(draft, each) !== null),
      clear: { type: 'placement', side: null },
      pick: {
        value: marks.every(({ curve }) => curve === mark.curve) ? (mark.curve ?? null) : null,
        options: (['above', 'below'] as const).map((side) => ({
          value: side,
          label: t(`properties.${side}`),
          act: { type: 'placement', side },
        })),
      },
    },
    {
      id: 'lineWordsAt',
      group: 'lines',
      shown: line?.words !== undefined,
      label: t('properties.lineWords'),
      active: line?.at !== undefined,
      clear: { type: 'lineWordsAt', at: null },
      pick: {
        standard: t('properties.lineWordsAt.start'),
        value: line?.at ?? null,
        options: LINE_WORDS_PLACES.map((at) => ({
          value: at,
          label: t(`properties.lineWordsAt.${at}`),
          act: { type: 'lineWordsAt', at },
        })),
      },
    },
    {
      id: 'hidden',
      group: common,
      shown: markFlaggable(mark),
      label: t('properties.hidden'),
      active: isMarkIn(draft, mark, 'hidden'),
      clear: { type: 'hide' },
    },
    {
      id: 'answer',
      group: common,
      shown: markFlaggable(mark),
      label: t('properties.answer'),
      active: isMarkIn(draft, mark, 'answers'),
      clear: { type: 'answer' },
    },
    {
      id: 'offset',
      group: common,
      shown: nudgeable(mark),
      label: t('properties.offset'),
      active: local || marks.some((each) => markMoved(draft, each, layoutRef)),
      clear: { type: 'resetPosition' },
      offset: {
        said: together
          ? t(local ? 'properties.offsetLocal' : 'properties.offsetValue', {
              x: inSpaces(x),
              y: inSpaces(y),
            })
          : t('properties.offsetsDiffer'),
        acts: [
          ...(local
            ? [
                {
                  label: t('properties.applyToAllLayouts'),
                  act: { type: 'moveToAllLayouts' } as const,
                },
              ]
            : []),
          {
            label: t('properties.resetInAllLayouts'),
            act: { type: 'resetPosition', everywhere: true },
          },
        ],
      },
    },
  ]
}

function noteProperties(
  state: EditorState,
  t: TFunction<'editor'>,
  language: string,
): readonly Property[] {
  const { mark, moreMarks } = state
  const notes = mark
    ? [mark, ...moreMarks].flatMap((each) => spellNotesAcross(markAlone(state, each)))
    : spellNotesAcross(state)
  const tempo = tempoHere(state)
  const percent = (value: number) => t('finalSpeed.percent', { percent: value })
  const valued = <K extends keyof NoteMarks>(
    mark: K,
    group: PropertyGroup,
    label: string,
    options: readonly NonNullable<NoteMarks[K]>[],
    say: (value: NonNullable<NoteMarks[K]>) => string,
    act: (value: NonNullable<NoteMarks[K]> | null) => EditorAction,
    shown = true,
  ): Property => {
    const values = new Set(notes.map((n) => n.marks?.[mark]))
    const [value] = values
    return {
      id: mark,
      group,
      label,
      shown,
      active: notes.some((n) => n.marks?.[mark] !== undefined),
      clear: act(null),
      pick: {
        value: values.size === 1 && value !== undefined ? String(value) : null,
        options: options.map((each) => ({ value: String(each), label: say(each), act: act(each) })),
      },
    }
  }
  const flag = (id: NoteFlag, group: PropertyGroup, label: ParseKeys<'editor'>): Property => ({
    id,
    group,
    label: t(label),
    shown: flagApplies(id)(state),
    active: flaggedAs(id)(state),
    clear: { type: 'flag', flag: id },
  })
  const spanFlag = (id: SpanFlag, group: PropertyGroup, label: ParseKeys<'editor'>): Property => ({
    id,
    group,
    label: t(label),
    shown: spanFlagApplies(id)(state),
    active: spanFlaggedAs(id)(state),
    clear: { type: 'spanFlag', flag: id },
  })
  const tempoFlag = (id: TempoFlag, label: ParseKeys<'editor'>): Property => ({
    id: `tempo-${id}`,
    group: 'tempo',
    label: t(label),
    shown: tempo !== undefined,
    active: tempo?.[id] === true,
    clear: { type: 'tempoFlag', flag: id },
  })
  const feather = FEATHERS.find((each) => flaggedAs(each)(state)) ?? null
  const singing = notes.filter(sung)
  const longestSubstituted = Math.max(
    0,
    ...notes.flatMap((n) => (n.marks?.fingerTo ? [n.durationTicks] : [])),
  )
  return [
    valued(
      'stem',
      'notes',
      t('properties.stem'),
      ['up', 'down'],
      (side) => t(`properties.${side}`),
      (side) => ({ type: 'stem', side }),
    ),
    valued(
      'head',
      'notes',
      t('noteheads.label'),
      NOTEHEADS,
      (head) => t(`noteheads.${head}`),
      (head) => ({ type: 'notehead', head }),
    ),
    valued(
      'ink',
      'notes',
      t('ink.label'),
      INKS,
      (ink) => t(`ink.${ink}`),
      (ink) => ({ type: 'ink', ink }),
    ),
    valued(
      'fermataHold',
      'pause',
      t('fermataHold.label'),
      FERMATA_HOLDS,
      (hold) => t('fermataHold.times', { times: hold.toLocaleString(language) }),
      (hold) => ({ type: 'fermataHold', hold }),
      notes.some((n) => fermataOf(n.marks?.articulations)),
    ),
    valued(
      'trillAccidental',
      'trills',
      t('trillAccidental.label'),
      TRILL_ACCIDENTALS,
      (accidental) => t(`trillAccidental.${accidental}`),
      (accidental) => ({ type: 'trillAccidental', accidental }),
      notes.some((n) => n.marks?.ornament === 'trill'),
    ),
    flag('trillUpper', 'trills', 'trillUpper'),
    valued(
      'finalSpeed',
      'tempo',
      t('finalSpeed.label'),
      FINAL_SPEEDS,
      percent,
      (speed) => ({ type: 'finalSpeed', speed }),
      notes.some((n) => movesTempo(n.marks?.expression)),
    ),
    valued('level', 'notes', t('noteLevel.label'), NOTE_LEVELS, percent, (level) => ({
      type: 'noteLevel',
      level,
    })),
    {
      id: 'notesAnswer',
      group: 'notes',
      label: t('properties.answer'),
      active: notes.length > 0 && notes.every(answered('notes')),
      clear: { type: 'answer' },
    },
    {
      id: 'lyricsAnswer',
      group: 'notes',
      shown: singing.length > 0,
      label: t('properties.lyricsAnswer'),
      active: singing.length > 0 && singing.every(answered('lyrics')),
      clear: { type: 'answer', of: 'lyrics' },
    },
    {
      id: 'chorus',
      group: 'notes',
      shown: singing.length > 0,
      label: t('lyrics.chorus'),
      active: singing.length > 0 && singing.every((n) => isChorus(n.lyrics)),
      clear: { type: 'chorus' },
    },
    flag('cue', 'notes', 'cueSize'),
    flag('forced', 'notes', 'forceDuration'),
    flag('mute', 'notes', 'suppressPlayback'),
    flag('noStem', 'notes', 'hideStem'),
    flag('noHead', 'notes', 'hideNotehead'),
    flag('uncautioned', 'accidentals', 'suppressCourtesy'),
    flag('noAccid', 'accidentals', 'hideAccidental'),
    state.mark?.kind === 'tie'
      ? spanFlag('dashed', 'ties', 'dashedTie')
      : spanFlag('dashed', 'slurs', 'dashedSlur'),
    spanFlag('editorial', 'slurs', 'editorialSlur'),
    flag('tieDashed', 'ties', 'dashedTie'),
    valued(
      'markSize',
      'common',
      t('markSize.label'),
      MARK_SIZES,
      percent,
      (size) => ({ type: 'markSize', size }),
      notes.some((n) => n.marks?.dynamic !== undefined || n.marks?.text !== undefined),
    ),
    tempoFlag('approx', 'tempoApprox'),
    tempoFlag('bracketed', 'tempoBracketed'),
    tempoFlag('wordOnly', 'tempoWordOnly'),
    tempoFlag('hidden', 'tempoHidden'),
    flag('dynamicEditorial', 'dynamics', 'dynamicEditorial'),
    flag('dynamicLinked', 'dynamics', 'dynamicLinked'),
    flag('dynamicVoice', 'dynamics', 'dynamicVoice'),
    spanFlag('niente', 'dynamics', 'niente'),
    spanFlag('words', 'dynamics', 'hairpinWords'),
    spanFlag('pocoAPoco', 'dynamics', 'pocoAPoco'),
    spanFlag('poco', 'dynamics', 'hairpinPoco'),
    spanFlag('molto', 'dynamics', 'hairpinMolto'),
    flag('fingerCautionary', 'fingering', 'cautionaryFingering'),
    flag('fingerEditorial', 'fingering', 'editorialFingering'),
    valued(
      'fingerLook',
      'fingering',
      t('fingerLook.label'),
      FINGER_LOOKS,
      (look) => t(`fingerLook.${look}`),
      (look) => ({ type: 'fingerLook', look }),
      notes.some((n) => n.finger !== undefined),
    ),
    valued(
      'fingerToAfter',
      'fingering',
      t('fingerToAfter.label'),
      SUBSTITUTION_DELAYS.filter((after) => after < longestSubstituted),
      (after) =>
        t('fingerToAfter.beats', {
          count: after / TICKS_PER_BEAT,
          beats: (after / TICKS_PER_BEAT).toLocaleString(language),
        }),
      (after) => ({ type: 'fingerToAfter', after }),
      longestSubstituted > (SUBSTITUTION_DELAYS[0] ?? 0),
    ),
    flag('tupletNoNumber', 'tuplets', 'tupletNoNumber'),
    flag('tupletNoBracket', 'tuplets', 'tupletNoBracket'),
    {
      id: 'beam',
      group: 'beams',
      label: t('properties.beam'),
      active: beamMarked(state),
      clear: { type: 'beam', beam: null },
      pick: {
        value: BEAM_MARKS.find((beam) => beamedAs(state, beam)) ?? null,
        options: BEAM_MARKS.map((beam) => ({
          value: beam,
          label: t(`properties.beams.${beam}`),
          act: { type: 'beam', beam },
        })),
      },
    },
    {
      id: 'feather',
      group: 'beams',
      label: t('properties.feathered'),
      active: notes.some((n) => n.marks?.feather !== undefined),
      clear: { type: 'flag', flag: 'featherAccel', turnsOn: false },
      pick: {
        value: feather,
        options: FEATHERS.map((each) => ({
          value: each,
          label: t(`properties.${each}`),
          act: { type: 'flag', flag: each },
        })),
      },
    },
    flag('laissezVibrer', 'ties', 'laissezVibrer'),
    flag('beamCentred', 'beams', 'beams.centred'),
    flag('beamletLeft', 'beams', 'beams.beamletLeft'),
    flag('beamletRight', 'beams', 'beams.beamletRight'),
  ]
}

export function propertiesOf(
  state: EditorState,
  t: TFunction<'editor'>,
  language: string,
): readonly Property[] {
  const { mark } = state
  const ofNotes = noteProperties(state, t, language)
  if (mark) {
    const group = groupOfMark(mark.kind)
    return [
      ...markProperties(state, t),
      ...ofNotes.filter(
        (each) =>
          (each.group === group &&
            ofSpans(each.id) === isSpanKind(mark.kind) &&
            !(isTie(mark.kind) && each.id === 'laissezVibrer')) ||
          (each.id === 'markSize' && WORDED.has(mark.kind)),
      ),
    ].filter((each) => each.shown !== false)
  }
  const shared = sharedGroups(state)
  return ofNotes.filter((each) => each.shown !== false && shared.has(each.group))
}
