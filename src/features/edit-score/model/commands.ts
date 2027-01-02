import type { ParseKeys } from 'i18next'
import type { PlacedNote } from '@piano/music/arrangement'
import {
  barAt,
  canCloseScore,
  canOpenScore,
  canReduceToPiano,
  type Draft,
  type HandId,
  type NoteLayer,
} from '@/entities/piece'
import type { ChosenKeys, EditorLetters, KeyCombo } from '@/entities/settings'
import {
  BEAM_MARKS,
  NOTEHEADS,
  type Articulation,
  type BeamMark,
  type ChordLook,
  type Courtesy,
  type ExtraSide,
  NOTE_VOICES,
  voiceOf,
  type Crossing,
  type NoteVoice,
} from '@piano/music'
import { isSingleStaff, ticksOf, type CharacterFlag, type TupletCount } from '@piano/music/notation'
import type { ShortcutScope } from '@piano/ui/lib'
import { selectionSpan, insertPlace } from './caret-moves'
import { caretReached } from './caret-staves'
import { chosenNotes, chosenSpan, shownValue, spellNotesAcross, spellSpan } from './chosen'
import { selectedStaves } from './chord-note'
import {
  canPasteArticulations,
  canPasteIntoVoice,
  canPasteLyrics,
  canPasteScaled,
  canSwapClip,
  copyTarget,
  whyNoPaste,
} from './clip-edits'
import {
  emptyTrailingBars,
  hasRepeats,
  isLaidOutByHand,
  startsSystem,
  systemBreaksIn,
  joinObstacle,
} from './bars'
import { hasFixedBars } from './open-layout'
import { hasBarMark, type BarMarkChoice } from './bar-marks'
import { chosenMarks } from './chosen-marks'
import { canExplode, canImplode, movedToStaff } from './explode'
import { canNameChords } from './named-chords'
import { addExtraStaff, extraStavesIn } from './extra-staves'
import { canEditOssia, type OssiaEdit } from './ossia'
import { canRealizeChords } from './realize'
import { canResetPositions } from './reset-positions'
import { canFillSlashes } from './slashes'
import { fieldClosedBy, type FieldKind } from './fields'
import {
  chordToLook,
  chordToRename,
  chordToRespell,
  chosenBars,
  systemBreaksScope,
} from './form-edits'
import { lineDrawn, noteLineLook, type Line } from './lines'
import { areDrawn, noteLineAcross, slurAcross } from './slurs-across'
import { tiesAcross } from './ties-across'
import { isMarkIn, markFlaggable, markMoved, nudgeable } from './mark-edits'
import { isChorus } from './lyrics'
import { answerState } from './answers'
import { markOn, notesMarked, takesMark, wordsHere } from './mark-on'
import { characterFlagsOf, restsTurnHidden, type MarkChoice, type TextFlag } from './marks'
import {
  canMeetNext,
  canSplit,
  canTie,
  carriesAccidental,
  carriesAccidentals,
  crossNotes,
  rotatable,
} from './notes'
import { whyKeepsTime } from './remove-time'
import { canScale } from './scale'
import { SPAN_FLAGS, type SpanFlag } from './spans'
import { spanFlagApplies, spanFlaggedAs } from './span-flags'
import {
  LEFT_OUT_FILTERS,
  MARK_FILTERS,
  SELECT_FILTERS,
  type EditorAction,
  type EditorState,
} from './state'
import { canDivide, DIVISIONS_MOST } from './instruments'
import {
  beamedAs,
  beamMarked,
  flagApplies,
  flaggedAs,
  flippable,
  headOf,
  type NoteFlag,
  carriesRhythmSlash,
} from './stems'
import { takesDot, takesTuplet, TUPLET_WORDS } from './values'
import {
  exchangeVoices,
  notesEdited,
  swapHands,
  VOICE_PAIRS,
  eachVoiceEdited,
  voicesAlone,
  voicesReached,
  type VoicePair,
} from './voices'

export type EditorText = ParseKeys<['editor', 'music']>

export interface CommandKeys extends KeyCombo {
  readonly offMac?: KeyCombo
  readonly piano?: KeyCombo | null
  readonly repeat?: true
}

export type PageAct =
  | { readonly type: 'field'; readonly field: FieldKind }
  | { readonly type: 'goTo' }
  | { readonly type: 'scrub'; readonly direction: -1 | 1 }
  | { readonly type: 'play' }
  | { readonly type: 'replay' }
  | { readonly type: 'playFromStart' }
  | { readonly type: 'escape' }
  | { readonly type: 'stop'; readonly what: 'slur' | 'hairpin' }
  | { readonly type: 'transformScale' }
  | { readonly type: 'mapPitches' }
  | { readonly type: 'properties' }
  | { readonly type: 'alignDynamics' }
  | { readonly type: 'lasso' }
  | { readonly type: 'lockSystems' }
  | { readonly type: 'stepSystem'; readonly by: 1 | -1 }
  | { readonly type: 'barsPicture' }
  | { readonly type: 'hand' }
  | { readonly type: 'zoomIn' }
  | { readonly type: 'zoomOut' }
  | { readonly type: 'scoreMenu' }
  | { readonly type: 'removeExtraStaff' }

export type CommandVia = 'keys' | 'pointer' | 'touch'

export interface PageState {
  readonly recording: boolean
  readonly lasso: boolean
}

export interface CommandState {
  readonly shown: boolean
  readonly enabled: boolean
  readonly checked?: boolean
  readonly reason?: EditorText
}

interface Declared<Id extends string> {
  readonly id: Id
  readonly label: EditorText
  readonly values?: Readonly<Record<string, string | number>>
  readonly description?: EditorText
  readonly keys?: CommandKeys
  readonly also?: readonly KeyCombo[]
  readonly scope?: ShortcutScope
  readonly staffOnlyKeys?: true
  readonly keysOf?: readonly string[]
  readonly state?: (editor: EditorState, page: PageState) => CommandState
}

type EditCommand<Id extends string> = Declared<Id> & {
  readonly edit: EditorAction | ((via: CommandVia) => EditorAction)
}

type PageCommand<Id extends string> = Declared<Id> & { readonly page: PageAct }

export type Command<Id extends string = string> = EditCommand<Id> | PageCommand<Id>

const edit = <const Id extends string>(
  id: Id,
  label: EditorText,
  action: EditCommand<Id>['edit'],
  more: Omit<Declared<Id>, 'id' | 'label'> = {},
): EditCommand<Id> => ({ id, label, edit: action, ...more })

const page = <const Id extends string>(
  id: Id,
  label: EditorText,
  act: PageAct,
  more: Omit<Declared<Id>, 'id' | 'label'> = {},
): PageCommand<Id> => ({ id, label, page: act, ...more })

const OPEN: CommandState = { shown: true, enabled: true }

const when = (enabled: boolean, reason: EditorText, checked?: boolean): CommandState => ({
  shown: true,
  enabled,
  reason,
  ...(checked === undefined ? {} : { checked }),
})

const toggled = (checked: boolean): CommandState => ({ shown: true, enabled: true, checked })

const barMarked = (choice: BarMarkChoice) => (editor: EditorState) =>
  toggled(hasBarMark(editor.draft, chosenBars(editor), choice))

const shownIf = (shown: boolean): CommandState => ({ shown, enabled: true })

const spelt = (editor: EditorState) => spellNotesAcross(editor).length > 0
const onStaff = (editor: EditorState) => editor.layer !== 'chords'
const chosenValue = (editor: EditorState) => (shownValue(editor) ?? editor.value).value

const needsNote = (editor: EditorState) => when(spelt(editor), 'reason.chooseNote')
const needsNoteInVoice = (editor: EditorState) =>
  when(notesEdited(editor).length > 0, 'reason.chooseNote')
function lineDrawnInAll(editor: EditorState, line: Line): boolean | null {
  const drawn = eachVoiceEdited(editor, { type: 'line', line })
    .map((alone) => lineDrawn(alone, line))
    .filter((each) => each !== null)
  return drawn.length === 0 ? null : drawn.every(Boolean)
}
const needsNotes = (editor: EditorState) =>
  when(spellNotesAcross(editor).length > 1, 'reason.chooseNotes')
const caretReaches = (direction: -1 | 1) => (editor: EditorState) =>
  when(caretReached(editor, direction) !== editor, 'reason.noStaffBeside')
const chosenOnStaves = (editor: EditorState): readonly PlacedNote[] =>
  selectedStaves(editor.draft, editor.layer, editor.selection).flatMap((layer) =>
    chosenNotes({ ...editor, layer }),
  )
const whyNoNote = (editor: EditorState) => (onStaff(editor) ? 'reason.chooseNote' : 'reason.staff')
const shifts = (editor: EditorState): CommandState =>
  when(
    editor.mark !== null ||
      selectedStaves(editor.draft, editor.layer, editor.selection).some(
        (layer) => chosenNotes(voicesAlone({ ...editor, layer })).length > 0,
      ),
    whyNoNote(editor),
  )
const steps = (editor: EditorState) =>
  onStaff(editor) && editor.selection === null ? OPEN : shifts(editor)

const NO_STAFF = { above: 'reason.noStaffAbove', below: 'reason.noStaffBelow' } as const

const reachesStaff =
  (side: Crossing, moved: (editor: EditorState, layer: NoteLayer) => Draft) =>
  (editor: EditorState) =>
    editor.layer !== 'chords' && spelt(editor)
      ? when(moved(editor, editor.layer) !== editor.draft, NO_STAFF[side])
      : when(false, whyNoNote(editor))
const crosses = (side: Crossing) =>
  reachesStaff(side, (editor, layer) => crossNotes(editor.draft, layer, spellSpan(editor), side))
const movesToStaff = (side: Crossing) =>
  reachesStaff(side, (editor, layer) =>
    movedToStaff(editor.draft, layer, chosenSpan(editor), side === 'above' ? -1 : 1),
  )
const swapsStaves = (editor: EditorState) =>
  when(
    (editor.layer === 'rh' || editor.layer === 'lh') &&
      swapHands(editor.draft, chosenBars(editor)) !== editor.draft,
    'reason.noStaffNotes',
  )
const exchanges = (pair: VoicePair) => (editor: EditorState) =>
  editor.layer === 'chords'
    ? when(false, 'reason.staff')
    : when(
        exchangeVoices(editor.draft, editor.layer, chosenBars(editor), pair) !== editor.draft,
        'reason.noVoicePair',
      )
const entersVoice = (to: NoteVoice) => (editor: EditorState) => {
  const notes = chosenOnStaves(editor)
  return when(
    notes.some((n) => voiceOf(n) !== to),
    notes.length === 0 ? whyNoNote(editor) : 'reason.inVoice',
  )
}

const needsStaff = (editor: EditorState) => when(onStaff(editor), 'reason.staff')

const key = (code: string, cap: string, more: Omit<CommandKeys, 'code' | 'cap'> = {}) => ({
  code,
  cap,
  ...more,
})

const VALUES = [
  { value: 128, word: 'hundredTwentyEighth', digit: 1 },
  { value: 64, word: 'sixtyFourth', digit: 2 },
  { value: 32, word: 'thirtySecond', digit: 3 },
  { value: 16, word: 'sixteenth', digit: 4 },
  { value: 8, word: 'eighth', digit: 5 },
  { value: 4, word: 'quarter', digit: 6 },
  { value: 2, word: 'half', digit: 7 },
  { value: 1, word: 'whole', digit: 8 },
  { value: 0.5, word: 'breve', digit: 9 },
] as const

const valueCommands = VALUES.map(({ value, word, digit }) =>
  edit(
    `score/value-${word}`,
    `values.${word}`,
    (via) =>
      via === 'keys' ? { type: 'value', value } : { type: 'value', value, retime: via === 'touch' },
    {
      keys: key(`Digit${digit}`, String(digit)),
      also: [{ code: `Numpad${digit}`, cap: String(digit) }],
      state: (editor) => toggled(shownValue(editor)?.value === value),
    },
  ),
)

const TUPLETS = [2, 3, 4, 5, 6, 7, 8, 9] as const satisfies readonly TupletCount[]

const tupletCommands = TUPLETS.map((num) =>
  edit(
    `score/tuplet-${num}`,
    `tuplets.${TUPLET_WORDS[num]}`,
    { type: 'tuplet', num },
    {
      ...(num === 9 ? {} : { keys: key(`Digit${num}`, String(num), { shift: true }) }),
      state: (editor) =>
        when(
          takesTuplet(chosenValue(editor), num, editor.draft.meter),
          'reason.noTuplet',
          shownValue(editor)?.tuplet?.num === num,
        ),
    },
  ),
)

const ACCIDENTALS = [
  { accidental: 0, word: 'natural', keys: key('Digit0', '0'), pad: 'Numpad0' },
  { accidental: -1, word: 'flat', keys: key('Minus', '−'), pad: 'NumpadSubtract' },
  { accidental: 1, word: 'sharp', keys: key('Equal', '='), pad: 'NumpadEqual' },
  { accidental: 2, word: 'doubleSharp' },
  { accidental: -2, word: 'doubleFlat' },
  { accidental: 3, word: 'tripleSharp' },
  { accidental: -3, word: 'tripleFlat' },
] as const

const accidentalCommands = ACCIDENTALS.map((each) =>
  edit(
    `score/accidental-${each.word}`,
    `accidentals.${each.word}`,
    { type: 'accidental', accidental: each.accidental },
    {
      ...('keys' in each
        ? { keys: each.keys, also: [{ code: each.pad, cap: each.keys.cap }] }
        : {}),
      state: (editor) =>
        when(
          notesEdited(editor).length > 0,
          'reason.chooseNote',
          carriesAccidental(notesEdited(editor), each.accidental),
        ),
    },
  ),
)

type KeyedArticulation = Extract<
  Articulation,
  'accent' | 'staccato' | 'marcato' | 'stress' | 'staccatissimo' | 'tenuto' | 'portato' | 'unstress'
>

const ARTICULATIONS: readonly {
  readonly articulation: KeyedArticulation
  readonly keys: CommandKeys
}[] = [
  { articulation: 'accent', keys: key('BracketLeft', '[') },
  { articulation: 'staccato', keys: key('BracketRight', ']') },
  { articulation: 'marcato', keys: key('Quote', '’', { piano: key('Quote', '’', { alt: true }) }) },
  { articulation: 'stress', keys: key('BracketLeft', '{', { shift: true }) },
  { articulation: 'staccatissimo', keys: key('BracketRight', '}', { shift: true }) },
  { articulation: 'tenuto', keys: key('Backslash', '\\') },
  { articulation: 'portato', keys: key('Backslash', '|', { shift: true }) },
  { articulation: 'unstress', keys: key('Quote', '"', { shift: true }) },
]

const marking = (mark: MarkChoice) => (editor: EditorState) =>
  when(takesMark(editor, mark), 'reason.chooseNote', markOn(editor, mark))

const articulationCommands = ARTICULATIONS.map(({ articulation, keys }) =>
  edit(
    `score/articulation-${articulation}`,
    `marks.${articulation}`,
    { type: 'mark', mark: { kind: 'articulation', articulation } },
    { keys, state: marking({ kind: 'articulation', articulation }) },
  ),
)

const LINES = [
  {
    line: 'slur',
    keys: key('KeyS', 'S', { piano: key('KeyS', 'S', { shift: true }) }),
    description: 'shortcuts.slur',
  },
  { line: 'cresc', keys: key('Comma', '<', { shift: true }) },
  { line: 'dim', keys: key('Period', '>', { shift: true }) },
  {
    line: 'messa',
    keys: key('Comma', '<', { shift: true, alt: true }),
    description: 'shortcuts.messa',
  },
  { line: 'messaDown' },
  { line: '8va', keys: key('Digit8', '8', { shift: true, mod: true }) },
  { line: '8vb', keys: key('Digit9', '9', { shift: true, mod: true }) },
  { line: '15ma' },
  { line: '15mb' },
  { line: '22ma' },
  { line: '22mb' },
  { line: 'bracket' },
  { line: 'bracket-dashed' },
  { line: 'bracket-dotted' },
  { line: 'bracket-start' },
  { line: 'bracket-end' },
  { line: 'line' },
  { line: 'line-dashed' },
  { line: 'line-arrow' },
  { line: 'line-dashed-arrow' },
  { line: 'line-wavy' },
  { line: 'line-thick' },
  { line: 'line-widening' },
  { line: 'line-narrowing' },
  { line: 'noteLine' },
  { line: 'noteLine-dashed' },
  { line: 'noteLine-arrow' },
  { line: 'noteLine-dashed-arrow' },
  { line: 'noteLine-wavy' },
  { line: 'trill-line' },
  { line: 'gliss' },
  { line: 'gliss-wavy' },
] as const satisfies readonly {
  line: Line
  keys?: CommandKeys
  description?: EditorText
}[]

const lineCommands = LINES.map((each) =>
  edit(
    `score/line-${each.line}`,
    `lines.${each.line}`,
    { type: 'line', line: each.line },
    {
      ...('keys' in each ? { keys: each.keys } : {}),
      ...('description' in each ? { description: each.description } : {}),
      state: (editor) => {
        const look = noteLineLook(each.line)
        const across = look
          ? noteLineAcross(editor, look)
          : each.line === 'slur'
            ? slurAcross(editor)
            : null
        const drawn = across
          ? areDrawn(editor.draft, [across])
          : look
            ? null
            : lineDrawnInAll(editor, each.line)
        return when(drawn !== null, 'reason.noLine', drawn === true)
      },
    },
  ),
)

const FLAGS = [
  { flag: 'cue', label: 'cueSize' },
  { flag: 'laissezVibrer', label: 'laissezVibrer' },
  { flag: 'forced', label: 'forceDuration' },
  { flag: 'uncautioned', label: 'suppressCourtesy' },
  { flag: 'mute', label: 'suppressPlayback' },
  { flag: 'noStem', label: 'hideStem' },
  { flag: 'noHead', label: 'hideNotehead' },
  { flag: 'noAccid', label: 'hideAccidental' },
  { flag: 'tieDashed', label: 'dashedTie' },
  { flag: 'fingerCautionary', label: 'cautionaryFingering' },
  { flag: 'fingerEditorial', label: 'editorialFingering' },
  { flag: 'trillUpper', label: 'trillUpper' },
  { flag: 'tupletNoNumber', label: 'tupletNoNumber' },
  { flag: 'dynamicEditorial', label: 'dynamicEditorial' },
  { flag: 'dynamicLinked', label: 'dynamicLinked' },
  { flag: 'dynamicVoice', label: 'dynamicVoice' },
  { flag: 'tupletNoBracket', label: 'tupletNoBracket' },
  { flag: 'featherAccel', label: 'beams.featherAccel' },
  { flag: 'beamCentred', label: 'beams.centred' },
  { flag: 'beamletLeft', label: 'beams.beamletLeft' },
  { flag: 'beamletRight', label: 'beams.beamletRight' },
  { flag: 'featherRit', label: 'beams.featherRit' },
] as const satisfies readonly { flag: NoteFlag; label: EditorText }[]

const flagCommands = FLAGS.map(({ flag, label }) =>
  edit(
    `score/flag-${flag}`,
    label,
    { type: 'flag', flag },
    {
      state: (editor) =>
        when(
          flagApplies(flag)(editor),
          spellNotesAcross(editor).length > 0 ? 'reason.flagNeedsMark' : 'reason.chooseNote',
          flaggedAs(flag)(editor),
        ),
    },
  ),
)

const SPAN_FLAG_LABELS = {
  dashed: 'dashedSlur',
  editorial: 'editorialSlur',
  niente: 'niente',
  words: 'hairpinWords',
  pocoAPoco: 'pocoAPoco',
  poco: 'hairpinPoco',
  molto: 'hairpinMolto',
} as const satisfies Readonly<Record<SpanFlag, EditorText>>

const spanFlagCommands = SPAN_FLAGS.map((flag) =>
  edit(
    `score/span-flag-${flag}`,
    SPAN_FLAG_LABELS[flag],
    { type: 'spanFlag', flag },
    {
      state: (editor) =>
        when(spanFlagApplies(flag)(editor), 'reason.chooseLine', spanFlaggedAs(flag)(editor)),
    },
  ),
)

const courtesyState = (look: Courtesy) => (editor: EditorState) => {
  const notes = spellNotesAcross(editor)
  return when(
    notes.length > 0,
    'reason.chooseNote',
    notes.length > 0 && notes.every((n) => n.courtesy === look),
  )
}

const noteheadCommands = [null, ...NOTEHEADS].map((head) =>
  edit(
    `score/notehead-${head ?? 'normal'}`,
    `noteheads.${head ?? 'normal'}`,
    { type: 'notehead', head },
    {
      state: (editor) =>
        when(spelt(editor), 'reason.chooseNote', spelt(editor) && headOf(editor) === head),
    },
  ),
)

const beamCommands = BEAM_MARKS.map((beam: BeamMark) =>
  edit(
    `score/beam-${beam}`,
    `beams.${beam}`,
    { type: 'beam', beam },
    {
      state: (editor) => when(spelt(editor), 'reason.chooseNote', beamedAs(editor, beam)),
    },
  ),
)

const exchangeCommands = VOICE_PAIRS.map(([one, two]) =>
  edit(
    `score/exchange-voices-${one}-${two}`,
    'voice.exchangePair',
    { type: 'exchangeVoices', pair: [one, two] },
    {
      values: { one, two },
      state: exchanges([one, two]),
    },
  ),
)

const moveToVoiceCommands = NOTE_VOICES.map((to: NoteVoice) =>
  edit(
    `score/voice-${to}`,
    'voice.moveTo',
    { type: 'changeVoice', to },
    { values: { n: to }, state: entersVoice(to) },
  ),
)

const PASTES = [
  { edit: 'pasteHalf', state: (editor: EditorState) => canPasteScaled(editor, 'pasteHalf') },
  { edit: 'pasteDouble', state: (editor: EditorState) => canPasteScaled(editor, 'pasteDouble') },
  { edit: 'pasteVoice1', state: canPasteIntoVoice },
  { edit: 'pasteVoice2', state: canPasteIntoVoice },
  { edit: 'pasteVoice3', state: canPasteIntoVoice },
  { edit: 'pasteVoice4', state: canPasteIntoVoice },
  { edit: 'pasteOssia', state: canPasteIntoVoice },
  { edit: 'pasteArticulations', state: canPasteArticulations },
  { edit: 'pasteLyrics', state: canPasteLyrics },
] as const

const pasteState = (editor: EditorState, can: boolean, otherwise: EditorText): CommandState => {
  const why = whyNoPaste(editor)
  if (why !== null) return when(false, `clip.${why}`)
  return when(can, onStaff(editor) ? otherwise : 'reason.staff')
}

const pasteCommands = PASTES.map((each) =>
  edit(
    `score/clip-${each.edit}`,
    each.edit,
    { type: 'clip', edit: each.edit },
    {
      state: (editor) =>
        pasteState(
          editor,
          each.state(editor),
          each.edit === 'pasteLyrics' ? 'clip.noLyrics' : 'clip.tooShort',
        ),
    },
  ),
)

const FIELDS = [
  {
    field: 'lyrics',
    label: 'lyrics.label',
    description: 'shortcuts.lyrics',
    keys: key('KeyL', 'L', { shift: true }),
  },
  {
    field: 'chord',
    label: 'chord.symbol',
    description: 'shortcuts.chord',
    keys: key('KeyQ', 'Q', { shift: true }),
  },
  {
    field: 'fingering',
    label: 'fingering',
    description: 'shortcuts.fingering',
    keys: key('KeyF', 'F', { shift: true }),
  },
  { field: 'dynamic', label: 'words.dynamic', keys: key('KeyD', 'D', { shift: true }) },
  {
    field: 'text',
    label: 'words.text',
    description: 'shortcuts.annotation',
    keys: key('KeyX', 'X', { shift: true }),
  },
  { field: 'figures', label: 'words.figures', keys: key('KeyG', 'G', { shift: true }) },
  { field: 'tempo', label: 'typed.tempo', keys: key('KeyT', 'T', { shift: true }) },
  { field: 'key', label: 'typed.key', keys: key('KeyK', 'K', { shift: true }) },
  { field: 'time', label: 'typed.time', keys: key('KeyM', 'M', { shift: true }) },
  { field: 'techniques', label: 'typed.techniques', keys: key('KeyP', 'P', { shift: true }) },
  { field: 'ornaments', label: 'typed.ornaments', keys: key('KeyO', 'O', { shift: true }) },
  { field: 'repeats', label: 'typed.repeats', keys: key('KeyR', 'R', { shift: true }) },
  {
    field: 'tuplet',
    label: 'typed.tuplet',
    keys: key('Semicolon', ';', { piano: key('Semicolon', ';', { shift: true }) }),
  },
  { field: 'clef', label: 'typed.clef', keys: key('KeyC', 'C', { shift: true }) },
  { field: 'holds', label: 'typed.holds', keys: key('KeyH', 'H', { shift: true }) },
  { field: 'bars', label: 'typed.bars', keys: key('KeyB', 'B', { shift: true }) },
  { field: 'interval', label: 'typed.interval', keys: key('KeyI', 'I', { shift: true }) },
  { field: 'moveBy', label: 'typed.moveBy', keys: key('KeyL', 'L', { alt: true, shift: true }) },
  { field: 'lineWords', label: 'typed.lineWords' },
] as const satisfies readonly {
  field: FieldKind
  label: EditorText
  description?: EditorText
  keys?: CommandKeys
}[]

const fieldCommands = FIELDS.map((each) =>
  page(
    `score/field-${each.field}`,
    each.label,
    { type: 'field', field: each.field },
    {
      ...('keys' in each ? { keys: each.keys } : {}),
      ...('description' in each ? { description: each.description } : {}),
      state: (editor) => {
        const why = fieldClosedBy(each.field, editor)
        return why === null ? OPEN : when(false, `reason.${why}`)
      },
    },
  ),
)

const OSSIAS = [
  { edit: 'add', label: 'bars.ossia', reason: 'reason.noOssiaNotes' },
  { edit: 'swap', label: 'bars.ossiaSwap', reason: 'reason.noOssia' },
  { edit: 'remove', label: 'bars.ossiaRemove', reason: 'reason.noOssia' },
] as const satisfies readonly { edit: OssiaEdit; label: EditorText; reason: EditorText }[]

const EXTRA_STAVES = [
  { hand: 'rh', side: 'above', label: 'extraStaff.rhAbove' },
  { hand: 'rh', side: 'below', label: 'extraStaff.rhBelow' },
  { hand: 'lh', side: 'above', label: 'extraStaff.lhAbove' },
  { hand: 'lh', side: 'below', label: 'extraStaff.lhBelow' },
] as const satisfies readonly { hand: HandId; side: ExtraSide; label: EditorText }[]

const texted = (editor: EditorState, on: boolean) =>
  when(chosenMarks(editor)?.text !== undefined, 'reason.noText', on)

const CHARACTER_FLAGS = [
  { flag: 'bold', label: 'words.bold' },
  { flag: 'italic', label: 'words.italic' },
  { flag: 'underline', label: 'words.underline' },
  { flag: 'strikethrough', label: 'words.strike' },
] as const satisfies readonly { flag: CharacterFlag; label: EditorText }[]

const TEXT_FLAGS = [
  { flag: 'textErase', id: 'score/text-erase', label: 'words.erase' },
  { flag: 'textBelow', id: 'score/text-below', label: 'words.below' },
] as const satisfies readonly { flag: TextFlag; id: string; label: EditorText }[]

const chordLooks = (look: ChordLook) => (editor: EditorState) => {
  const chosen = chordToLook(editor)
  return when(chosen !== undefined, 'reason.noChordSymbol', chosen?.look === look)
}

const DIVISIONS = Array.from({ length: DIVISIONS_MOST - 1 }, (_, at) => at + 2)

const divides = (editor: EditorState) =>
  editor.layer !== 'chords' && isSingleStaff(editor.layer) && canDivide(editor.draft, editor.layer)

const sings = (editor: EditorState) =>
  when(
    spellNotesAcross(editor).some((n) => n.lyrics?.some(Boolean)),
    'reason.chooseSung',
  )

const respellable = (editor: EditorState) =>
  when(spelt(editor) || chordToRespell(editor) !== undefined, 'reason.chooseNote')

const tieable = (editor: EditorState) => {
  const ties = tiesAcross(editor)
  if (ties.length > 0) return when(true, 'reason.noTie', areDrawn(editor.draft, ties))
  return when(
    editor.layer !== 'chords' &&
      canTie(
        editor.draft,
        editor.layer,
        editor.selection ? selectionSpan(editor.selection) : editor.caret,
      ),
    'reason.noTie',
  )
}

const graces = (editor: EditorState) => {
  const notes = chosenNotes(voicesAlone(editor, voicesReached(editor, 'one')))
  return when(
    notes.length > 0,
    whyNoNote(editor),
    notes.some((n) => (n.marks?.grace?.length ?? 0) > 0),
  )
}

const splits = (editor: EditorState) =>
  when(
    canSplit(notesEdited(editor), ticksOf(editor.value, editor.draft.meter)),
    'reason.nothingToSplit',
  )

const meets = (fit: 'extend' | 'shorten') => (editor: EditorState) =>
  when(
    editor.layer !== 'chords' && canMeetNext(editor.draft, editor.layer, notesEdited(editor), fit),
    'reason.nothingToMeet',
  )

function restsTurn(editor: EditorState): readonly boolean[] {
  const { draft, layer, mark, selection } = editor
  if (mark || layer === 'chords') return []
  return selectedStaves(draft, layer, selection).flatMap(
    (staff) =>
      restsTurnHidden(draft, staff, chosenSpan({ ...editor, layer: staff }), editor.voice) ?? [],
  )
}

const hiding = (editor: EditorState): CommandState => {
  const rests = restsTurn(editor)
  const chord = editor.layer === 'chords' && editor.mark === null ? chordToLook(editor) : undefined
  const can = markFlaggable(editor.mark) || chord !== undefined || rests.length > 0
  const hidden =
    (rests.length > 0 && !rests.includes(true)) ||
    (editor.mark !== null && isMarkIn(editor.draft, editor.mark, 'hidden')) ||
    chord?.look === 'hidden'
  return when(can, 'reason.noHide', hidden)
}

const answering = (editor: EditorState): CommandState => {
  const { can, on } = answerState(editor)
  return when(can, 'reason.noAnswer', on)
}

const singingChorus = (editor: EditorState): CommandState => {
  const sung = spellNotesAcross(editor).filter((n) => n.lyrics?.some(Boolean))
  return when(
    sung.length > 0,
    'reason.chooseSung',
    sung.length > 0 && sung.every((n) => isChorus(n.lyrics)),
  )
}

const dynamicsChosen = (editor: EditorState) =>
  [editor.mark, ...editor.moreMarks].filter((each) => each !== null && each.kind === 'dynamic')
    .length

const recordingBlocks = (state: CommandState, at: PageState): CommandState =>
  at.recording ? { ...state, enabled: false, reason: 'reason.whileRecording' } : state

const scaled = (by: 0.5 | 2) => (editor: EditorState) =>
  when(
    canScale(editor, by),
    by === 0.5 && spelt(editor) ? 'reason.tooShortToHalve' : 'reason.chooseNote',
  )

export const COMMAND_LIST = [
  ...valueCommands,
  edit(
    'score/dot',
    'shortcuts.dot',
    { type: 'dot' },
    {
      keys: key('Period', '.'),
      also: [{ code: 'NumpadDecimal', cap: '.' }],
      state: (editor) =>
        when(
          takesDot(chosenValue(editor), editor.draft.meter, editor.dotting),
          'reason.noDot',
          (shownValue(editor)?.dots ?? 0) > 0,
        ),
    },
  ),
  edit(
    'score/cycle-dots',
    'shortcuts.cycleDots',
    { type: 'cycleDots' },
    {
      keys: key('Period', '.', { alt: true }),
      also: [{ code: 'NumpadDecimal', cap: '.', alt: true }],
    },
  ),
  edit(
    'score/rest-input',
    'rest',
    { type: 'restInput' },
    {
      description: 'shortcuts.rest',
      keys: key('Comma', ','),
      state: (editor) => toggled(editor.restInput),
    },
  ),
  edit(
    'score/tie',
    'marks.tie',
    { type: 'tie' },
    {
      description: 'shortcuts.tie',
      keys: key('KeyT', 'T', { piano: key('KeyT', 'T', { alt: true }) }),
      state: tieable,
    },
  ),
  ...tupletCommands,
  edit(
    'score/end-tuplet',
    'shortcuts.endTuplet',
    { type: 'endTuplet' },
    {
      keys: key('Semicolon', ':', { shift: true, piano: null }),
    },
  ),
  edit(
    'score/grace',
    'toolbox.grace.label',
    { type: 'grace' },
    {
      description: 'shortcuts.grace',
      keys: key('Slash', '/'),
      also: [{ code: 'NumpadDivide', cap: '/' }],
      state: graces,
    },
  ),
  edit(
    'score/acciaccatura',
    'shortcuts.acciaccatura',
    { type: 'grace', kind: 'acciaccatura' },
    {
      keys: key('Slash', '/', { alt: true }),
      also: [{ code: 'NumpadDivide', cap: '/', alt: true }],
      state: graces,
    },
  ),
  ...accidentalCommands,
  edit(
    'score/respell',
    'respell',
    { type: 'respell' },
    {
      description: 'shortcuts.respell',
      keys: key('Equal', '=', { alt: true }),
      also: [{ code: 'NumpadEqual', cap: '=', alt: true }],
      state: respellable,
    },
  ),
  edit(
    'score/respell-below',
    'respell',
    { type: 'respell', direction: -1 },
    {
      description: 'shortcuts.respellBelow',
      keys: key('Minus', '−', { alt: true }),
      also: [{ code: 'NumpadSubtract', cap: '−', alt: true }],
      state: respellable,
    },
  ),
  edit(
    'score/simplify-accidentals',
    'simplifyAccidentals',
    { type: 'simplifyAccidentals' },
    {
      description: 'shortcuts.simplifyAccidentals',
      state: (editor) => when(spellNotesAcross(editor).length > 0, 'reason.chooseNote'),
    },
  ),
  edit(
    'score/courtesy',
    'courtesy',
    { type: 'courtesy' },
    {
      description: 'shortcuts.courtesy',
      keys: key('Equal', '=', { alt: true, shift: true }),
      state: courtesyState(true),
    },
  ),
  edit(
    'score/courtesy-square',
    'squareAccidental',
    { type: 'courtesy', look: 'square' },
    { state: courtesyState('square') },
  ),
  ...articulationCommands,
  edit(
    'score/clear-articulations',
    'marks.removeArticulations',
    { type: 'clearArticulations' },
    {
      state: (editor) =>
        when(
          notesMarked(editor, { kind: 'articulation' }).some(
            (n) => (n.marks?.articulations?.length ?? 0) > 0,
          ),
          'reason.noArticulations',
        ),
    },
  ),
  edit(
    'score/repeat',
    'repeat',
    { type: 'repeat' },
    {
      description: 'shortcuts.repeat',
      keys: key('KeyR', 'R', { piano: key('KeyR', 'R', { shift: true, alt: true }) }),
      state: needsNoteInVoice,
    },
  ),
  edit(
    'score/scissors',
    'scissors',
    { type: 'scissors' },
    {
      keys: key('KeyU', 'U', { piano: key('KeyU', 'U', { shift: true }) }),
      state: splits,
    },
  ),
  edit(
    'score/scissors-every',
    'scissorsEvery',
    { type: 'scissors', every: true },
    {
      keys: key('KeyU', 'U', { alt: true }),
      state: splits,
    },
  ),
  edit(
    'score/rename-chord',
    'renameChord',
    { type: 'renameChord' },
    {
      description: 'shortcuts.renameChord',
      keys: key('KeyK', 'K', { shift: true, alt: true }),
      state: (editor) => when(chordToRename(editor) !== undefined, 'reason.noEquivalent'),
    },
  ),
  ...lineCommands,
  page(
    'score/stop-slur',
    'shortcuts.stopSlur',
    { type: 'stop', what: 'slur' },
    {
      keys: key('KeyS', 'S', { shift: true, piano: null }),
    },
  ),
  page(
    'score/stop-hairpin',
    'shortcuts.stopHairpin',
    { type: 'stop', what: 'hairpin' },
    {
      keys: key('Slash', '?', { shift: true }),
    },
  ),
  edit(
    'score/flip',
    'flip',
    { type: 'flip' },
    {
      description: 'shortcuts.flip',
      keys: key('KeyF', 'F', { alt: true }),
      state: (editor) => when(flippable(editor), 'reason.noFlip'),
    },
  ),
  edit(
    'score/hide',
    'hide',
    { type: 'hide' },
    {
      description: 'shortcuts.hide',
      keys: key('KeyH', 'H', { shift: true, mod: true }),
      state: hiding,
    },
  ),
  edit(
    'score/answer',
    'answer.mark',
    { type: 'answer' },
    {
      description: 'shortcuts.answer',
      keys: key('KeyH', 'H', { alt: true, mod: true }),
      state: answering,
    },
  ),
  edit(
    'score/lyrics-answer',
    'properties.lyricsAnswer',
    { type: 'answer', of: 'lyrics' },
    { state: sings },
  ),
  edit(
    'score/reset-position',
    'moveMark.reset',
    { type: 'resetPosition' },
    {
      description: 'shortcuts.resetPosition',
      keys: key('KeyP', 'P', { shift: true, mod: true }),
      state: (editor) =>
        when(
          editor.mark !== null && markMoved(editor.draft, editor.mark, editor.layoutRef),
          nudgeable(editor.mark) ? 'reason.notMoved' : 'reason.noMove',
        ),
    },
  ),
  edit(
    'score/nudge-up',
    'moveMark.up',
    { type: 'nudge', by: 1 },
    {
      state: (editor) => when(nudgeable(editor.mark), 'reason.noMove'),
    },
  ),
  edit(
    'score/nudge-down',
    'moveMark.down',
    { type: 'nudge', by: -1 },
    {
      state: (editor) => when(nudgeable(editor.mark), 'reason.noMove'),
    },
  ),
  edit(
    'score/trill',
    'marks.trill',
    { type: 'mark', mark: { kind: 'ornament', ornament: 'trill' } },
    {
      description: 'shortcuts.trill',
      keys: key('KeyT', 'T', { shift: true, alt: true }),
      state: marking({ kind: 'ornament', ornament: 'trill' }),
    },
  ),
  edit(
    'score/pedal',
    'marks.pedalDown',
    { type: 'mark', mark: { kind: 'pedal', pedal: 'down' } },
    {
      description: 'shortcuts.pedal',
      keys: key('KeyP', 'P', { shift: true, alt: true }),
      state: marking({ kind: 'pedal', pedal: 'down' }),
    },
  ),
  edit(
    'score/bar-after',
    'bars.insert',
    { type: 'bars', edit: 'insert' },
    {
      description: 'shortcuts.barAfter',
      keys: key('Enter', 'Enter', { alt: true }),
    },
  ),
  edit('score/bar-before', 'bars.insertBefore', { type: 'bars', edit: 'insertBefore' }),
  edit(
    'score/bar-end',
    'shortcuts.barEnd',
    { type: 'bars', edit: 'insertEnd' },
    {
      keys: key('Enter', 'Enter', { shift: true, mod: true }),
    },
  ),
  edit(
    'score/bar-delete',
    'bars.delete',
    { type: 'bars', edit: 'delete' },
    {
      description: 'shortcuts.barDelete',
      keys: key('Backspace', 'Backspace', { mod: true }),
    },
  ),
  edit(
    'score/bar-split',
    'bars.split',
    { type: 'bars', edit: 'split' },
    {
      state: ({ draft, caret }) => when(barAt(draft, caret).start !== caret, 'reason.barStart'),
    },
  ),
  edit(
    'score/bar-join',
    'bars.join',
    { type: 'bars', edit: 'join' },
    {
      state: (editor) => {
        const obstacle = joinObstacle(editor.draft, chosenBars(editor))
        return obstacle ? when(false, `reason.join${obstacle}`) : OPEN
      },
    },
  ),
  edit(
    'score/unroll',
    'bars.unroll',
    { type: 'bars', edit: 'unroll' },
    {
      state: (editor) => when(hasRepeats(editor.draft), 'reason.noRepeats'),
    },
  ),
  edit(
    'score/trim-end',
    'bars.trimEnd',
    { type: 'bars', edit: 'trimEnd' },
    {
      state: (editor) => when(emptyTrailingBars(editor.draft) !== null, 'reason.noEmptyEnd'),
    },
  ),
  edit(
    'score/bar-rest',
    'bars.barRest',
    { type: 'barRest' },
    {
      state: (editor) => when(editor.layer !== 'chords', 'reason.onStaff'),
    },
  ),
  edit('score/movement', 'barline.movement', { type: 'barMarks', choice: 'movement' }),
  edit(
    'score/uncounted',
    'barline.uncounted',
    { type: 'barMarks', choice: 'uncounted' },
    { state: barMarked('uncounted') },
  ),
  ...OSSIAS.map(({ edit: ossia, label, reason }) =>
    edit(
      `score/ossia-${ossia}`,
      label,
      { type: 'ossia', edit: ossia },
      {
        state: (editor) => when(canEditOssia(editor, ossia), reason),
      },
    ),
  ),
  ...EXTRA_STAVES.map(({ hand, side, label }) =>
    edit(
      `score/extra-staff-${hand}-${side}`,
      label,
      { type: 'addExtraStaff', hand, side },
      {
        state: (editor) =>
          editor.draft.leadSheet
            ? when(false, 'reason.pianoHidden')
            : when(
                addExtraStaff(editor.draft, chosenBars(editor), hand, side) !== editor.draft,
                'reason.hasExtraStaff',
              ),
      },
    ),
  ),
  page(
    'score/extra-staff-remove',
    'extraStaff.remove',
    { type: 'removeExtraStaff' },
    { state: (editor) => when(extraStavesIn(editor).length > 0, 'reason.noExtraStaff') },
  ),
  edit(
    'score/reset-bar-positions',
    'bars.resetPositions',
    { type: 'resetPosition' },
    {
      state: (editor) => when(canResetPositions(editor), 'reason.nothingMoved'),
    },
  ),
  edit('score/new-section', 'bars.newSection', { type: 'bars', edit: 'newSection' }),
  edit(
    'score/remove-time',
    'removeTime',
    { type: 'removeTime' },
    {
      keys: key('Delete', 'Delete', { mod: true }),
      state: (editor) => {
        const why = whyKeepsTime(editor)
        return why === null ? OPEN : when(false, `reason.${why}`)
      },
    },
  ),
  edit(
    'score/system-break',
    'bars.systemBreak',
    { type: 'bars', edit: 'systemBreak' },
    {
      description: 'shortcuts.systemBreak',
      keys: key('KeyS', 'S', { mod: true, alt: true }),
      state: (editor) =>
        when(
          !hasFixedBars(editor),
          'reason.fixedBars',
          startsSystem(editor.draft, chosenBars(editor).from),
        ),
    },
  ),
  edit('score/one-system', 'bars.oneSystem', { type: 'bars', edit: 'oneSystem' }),
  edit(
    'score/frame-break',
    'barline.frameBreak',
    { type: 'barMarks', choice: 'frameBreak' },
    { state: barMarked('frameBreak') },
  ),
  page('score/lock-systems', 'bars.lockSystems', { type: 'lockSystems' }),
  page('score/system-up', 'bars.systemUp', { type: 'stepSystem', by: -1 }),
  page('score/system-down', 'bars.systemDown', { type: 'stepSystem', by: 1 }),
  page('score/bars-picture', 'bars.picture', { type: 'barsPicture' }),
  edit(
    'score/reset-systems',
    'bars.resetSystems',
    { type: 'bars', edit: 'resetSystems' },
    {
      state: (editor) =>
        when(isLaidOutByHand(editor.draft, editor.layoutRef), 'reason.noLayoutBreaks'),
    },
  ),
  edit(
    'score/remove-system-breaks',
    'bars.removeSystemBreaks',
    { type: 'bars', edit: 'removeSystemBreaks' },
    {
      state: (editor) =>
        when(systemBreaksIn(editor.draft, systemBreaksScope(editor)), 'reason.noSystemBreaks'),
    },
  ),
  edit(
    'score/repeat-start',
    'barline.repeatStart',
    { type: 'barMarks', choice: 'repeatStart' },
    {
      state: barMarked('repeatStart'),
      keys: key('BracketLeft', '[', { shift: true, alt: true }),
    },
  ),
  edit(
    'score/repeat-end',
    'barline.repeatEnd',
    { type: 'barMarks', choice: 'repeatEnd' },
    {
      state: barMarked('repeatEnd'),
      keys: key('BracketRight', ']', { shift: true, alt: true }),
    },
  ),
  edit(
    'score/rehearsal-mark',
    'barline.rehearsalMark',
    { type: 'barMarks', choice: 'rehearsalMark' },
    {
      state: barMarked('rehearsalMark'),
      keys: key('KeyA', 'A', { shift: true }),
    },
  ),
  page(
    'score/scrub-back',
    'scrub.back',
    { type: 'scrub', direction: -1 },
    {
      keys: key('BracketLeft', '[', { mod: true, alt: true }),
    },
  ),
  page(
    'score/scrub-on',
    'scrub.on',
    { type: 'scrub', direction: 1 },
    {
      keys: key('BracketRight', ']', { mod: true, alt: true }),
    },
  ),
  edit(
    'score/insert',
    'mode.insert',
    { type: 'insert' },
    {
      staffOnlyKeys: true,
      description: 'shortcuts.insert',
      keys: key('KeyI', 'I', { piano: key('Insert', 'Insert') }),
      also: [{ code: 'Insert', cap: 'Insert' }],
      state: (editor) => toggled(editor.insert),
    },
  ),
  edit(
    'score/chord-input',
    'mode.chord',
    { type: 'mode', mode: 'chord' },
    {
      staffOnlyKeys: true,
      description: 'shortcuts.chordInput',
      keys: key('KeyQ', 'Q', { piano: key('KeyQ', 'Q', { alt: true }) }),
      state: (editor) => toggled(editor.mode === 'chord'),
    },
  ),
  edit(
    'score/lock-duration',
    'mode.pitches',
    { type: 'mode', mode: 'pitches' },
    {
      staffOnlyKeys: true,
      description: 'shortcuts.lockDuration',
      keys: key('KeyL', 'L', { piano: key('KeyL', 'L', { alt: true }) }),
      state: (editor) => toggled(editor.mode === 'pitches'),
    },
  ),
  edit(
    'score/force-input',
    'toolbox.forceInput',
    { type: 'forceInput' },
    {
      description: 'shortcuts.forceInput',
      keys: key('KeyO', 'O', { piano: key('KeyO', 'O', { alt: true }) }),
      state: (editor) => toggled(editor.forceInput),
    },
  ),
  edit(
    'score/pitch-first',
    'toolbox.pitchFirst',
    { type: 'pitchFirst' },
    {
      description: 'shortcuts.pitchFirst',
      keys: key('KeyK', 'K', { piano: key('KeyK', 'K', { alt: true }) }),
      state: (editor) => toggled(editor.pitchFirst),
    },
  ),
  edit(
    'score/start-input',
    'toolbox.startInput',
    { type: 'noteInput', on: true },
    {
      description: 'shortcuts.startInput',
      keys: key('KeyN', 'N', { shift: true }),
    },
  ),
  edit(
    'score/note-input',
    'toolbox.startInput',
    { type: 'noteInput', on: true },
    {
      keysOf: ['score/start-input', 'score/escape'],
      state: (editor) => toggled(editor.caretShown),
    },
  ),
  edit(
    'score/select-tool',
    'toolbox.select',
    { type: 'noteInput', on: false },
    {
      state: (editor) => toggled(!editor.caretShown),
    },
  ),
  edit(
    'score/add-on-drag',
    'addOnDrag',
    { type: 'addOnDrag' },
    {
      state: (editor) => toggled(editor.addOnDrag),
    },
  ),
  edit(
    'score/insert-scope',
    'shortcuts.insertScope',
    { type: 'insertScope' },
    {
      keys: key('KeyI', 'I', { alt: true }),
    },
  ),
  edit(
    'score/insert-stop',
    'insertStop',
    { type: 'insertStop' },
    {
      state: (editor) =>
        when(
          editor.insertStop !== null || insertPlace(editor) !== null,
          'reason.afterStart',
          editor.insertStop !== null,
        ),
    },
  ),
  edit(
    'score/next-here',
    'nextHere',
    { type: 'markHere', direction: 1 },
    {
      keys: key('Tab', 'Tab', { alt: true, offMac: key('Period', '.', { mod: true, alt: true }) }),
    },
  ),
  edit(
    'score/previous-here',
    'previousHere',
    { type: 'markHere', direction: -1 },
    {
      keys: key('Tab', 'Tab', {
        alt: true,
        shift: true,
        offMac: key('Comma', ',', { mod: true, alt: true }),
      }),
    },
  ),
  edit(
    'score/caret-above',
    'caretAbove',
    { type: 'reachCaret', direction: 1 },
    { keys: key('ArrowUp', '↑', { shift: true }), state: caretReaches(1) },
  ),
  edit(
    'score/caret-below',
    'caretBelow',
    { type: 'reachCaret', direction: -1 },
    { keys: key('ArrowDown', '↓', { shift: true }), state: caretReaches(-1) },
  ),
  edit(
    'score/lock-caret',
    'lockCaret',
    { type: 'lockCaret' },
    {
      keys: key('KeyI', 'I', { alt: true, shift: true }),
      state: (editor) => toggled(editor.caretLocked),
    },
  ),
  edit(
    'score/text-system',
    'words.system',
    { type: 'textSystem' },
    {
      keys: key('KeyX', 'X', { shift: true, alt: true }),
      state: (editor) => texted(editor, chosenMarks(editor)?.textSystem === true),
    },
  ),
  edit(
    'score/next-voice',
    'voice.next',
    { type: 'voice' },
    {
      keys: key('KeyV', 'V', { piano: key('KeyV', 'V', { shift: true }) }),
      state: (editor) => when(onStaff(editor), 'reason.staff', editor.voice > 1 && onStaff(editor)),
    },
  ),
  edit(
    'score/new-voice',
    'toolbox.voice.voice',
    { type: 'voice', create: 'voice' },
    {
      description: 'shortcuts.newVoice',
      keys: key('KeyV', 'V', { shift: true, piano: null }),
      state: needsStaff,
    },
  ),
  edit(
    'score/new-slash-voice',
    'toolbox.voice.slash',
    { type: 'voice', create: 'slash' },
    {
      description: 'shortcuts.newSlashVoice',
      keys: key('KeyV', 'V', { shift: true, alt: true, piano: null }),
      state: needsStaff,
    },
  ),
  edit(
    'score/cross-up',
    'crossUp',
    { type: 'cross', to: 'above' },
    {
      keys: key('KeyN', 'N', { piano: key('ArrowUp', '↑', { mod: true, shift: true }) }),
      state: crosses('above'),
    },
  ),
  edit(
    'score/cross-down',
    'crossDown',
    { type: 'cross', to: 'below' },
    {
      keys: key('KeyM', 'M', { piano: key('ArrowDown', '↓', { mod: true, shift: true }) }),
      state: crosses('below'),
    },
  ),
  page(
    'score/play',
    'play',
    { type: 'play' },
    {
      description: 'shortcuts.playOther',
      keys: key('KeyP', 'P', { piano: null }),
    },
  ),
  page(
    'score/replay',
    'shortcuts.replay',
    { type: 'replay' },
    {
      keys: key('Space', 'Space', { shift: true }),
    },
  ),
  page(
    'score/play-from-start',
    'shortcuts.playFromStart',
    { type: 'playFromStart' },
    {
      keys: key('Space', 'Space', { shift: true, alt: true }),
    },
  ),
  ...fieldCommands,
  edit(
    'score/numeral',
    'words.numeral',
    { type: 'numeral' },
    {
      description: 'shortcuts.numeral',
      keys: key('KeyK', 'K', { shift: true, mod: true }),
      state: (editor) => toggled(wordsHere(editor)?.numeral !== undefined),
    },
  ),
  edit(
    'score/nashville',
    'words.nashville',
    { type: 'nashville' },
    { state: (editor) => toggled(wordsHere(editor)?.nashville !== undefined) },
  ),
  edit(
    'score/undo',
    'undo',
    { type: 'undo' },
    {
      keys: key('KeyZ', 'Z', { mod: true }),
      state: (editor, at) =>
        recordingBlocks(when(editor.past.length > 0, 'reason.nothingToUndo'), at),
    },
  ),
  edit(
    'score/redo',
    'redo',
    { type: 'redo' },
    {
      keys: key('KeyZ', 'Z', { mod: true, shift: true }),
      also: [{ code: 'KeyY', cap: 'Y', mod: true }],
      state: (editor, at) =>
        recordingBlocks(when(editor.future.length > 0, 'reason.nothingToRedo'), at),
    },
  ),
  edit(
    'score/copy',
    'copy',
    { type: 'clip', edit: 'copy' },
    {
      keys: key('KeyC', 'C', { mod: true }),
      also: [{ code: 'KeyC', cap: 'C', mod: true, shift: true }],
      state: (editor) => when(copyTarget(editor) !== null, 'clip.nothing'),
    },
  ),
  edit(
    'score/cut',
    'cut',
    { type: 'clip', edit: 'cut' },
    {
      keys: key('KeyX', 'X', { mod: true }),
      also: [{ code: 'KeyX', cap: 'X', mod: true, shift: true }],
      state: (editor, at) => recordingBlocks(when(copyTarget(editor) !== null, 'clip.nothing'), at),
    },
  ),
  edit(
    'score/paste',
    'paste',
    { type: 'clip', edit: 'paste' },
    {
      keys: key('KeyV', 'V', { mod: true }),
      also: [{ code: 'KeyV', cap: 'V', mod: true, shift: true }],
      state: (editor, at) => {
        const why = whyNoPaste(editor)
        return recordingBlocks(when(why === null, `clip.${why ?? 'empty'}`), at)
      },
    },
  ),
  ...pasteCommands,
  edit(
    'score/clip-swap',
    'swapClip',
    { type: 'clip', edit: 'swap' },
    {
      state: (editor) => pasteState(editor, canSwapClip(editor), 'reason.chooseNote'),
    },
  ),
  edit(
    'score/select-all',
    'select.all',
    { type: 'selectAll' },
    {
      description: 'shortcuts.selectAll',
      keys: key('KeyA', 'A', { mod: true }),
    },
  ),
  edit(
    'score/select-more',
    'select.more',
    { type: 'selectMore' },
    {
      description: 'shortcuts.selectMore',
      keys: key('KeyA', 'A', { mod: true, shift: true }),
    },
  ),
  edit('score/staff-above', 'select.staffAbove', { type: 'reachStaff', direction: 1, far: false }),
  edit('score/staff-below', 'select.staffBelow', { type: 'reachStaff', direction: -1, far: false }),
  ...SELECT_FILTERS.map((keep) =>
    edit(
      `score/filter-${keep}`,
      `select.${keep}`,
      { type: 'filter', keep },
      {
        state: (editor) =>
          when(
            onStaff(editor) &&
              (editor.selection !== null ||
                ((keep === 'top' || keep === 'bottom') && spelt(editor))),
            'reason.chooseMusic',
          ),
      },
    ),
  ),
  ...MARK_FILTERS.map((kind) =>
    edit(
      `score/only-${kind}`,
      `select.${kind}`,
      { type: 'marksOnly', kind },
      {
        state: needsStaff,
      },
    ),
  ),
  ...LEFT_OUT_FILTERS.map((kind) =>
    edit(
      `score/leave-out-${kind}`,
      `select.leaveOut.${kind}`,
      { type: 'leaveOut', kind },
      {
        state: (editor) => when(editor.selection !== null, 'reason.chooseMusic'),
      },
    ),
  ),
  page('score/go-to', 'goToBar.title', { type: 'goTo' }, { keys: key('KeyG', 'G', { mod: true }) }),
  edit(
    'score/deselect',
    'shortcuts.deselect',
    { type: 'deselect' },
    {
      keys: key('KeyD', 'D', { mod: true }),
    },
  ),
  edit(
    'score/grid-coarser',
    'grid.coarser',
    { type: 'grid', direction: 1 },
    {
      keys: key('BracketLeft', '[', { alt: true }),
    },
  ),
  edit(
    'score/grid-finer',
    'grid.finer',
    { type: 'grid', direction: -1 },
    {
      keys: key('BracketRight', ']', { alt: true }),
    },
  ),
  edit(
    'score/delete',
    'deleteNotes',
    { type: 'delete' },
    {
      description: 'shortcuts.deleteForward',
      keys: key('Delete', 'Delete'),
      state: (_, at) => recordingBlocks(OPEN, at),
    },
  ),
  edit(
    'score/delete-back',
    'shortcuts.delete',
    { type: 'delete', back: true },
    {
      keys: key('Backspace', 'Backspace'),
    },
  ),
  page('score/escape', 'shortcuts.escape', { type: 'escape' }, { keys: key('Escape', 'Esc') }),
  edit(
    'score/next-system',
    'shortcuts.nextSystem',
    { type: 'noteInput', system: 1 },
    {
      keys: key('Enter', 'Enter'),
    },
  ),
  edit(
    'score/previous-system',
    'shortcuts.previousSystem',
    { type: 'noteInput', system: -1 },
    {
      keys: key('Enter', 'Enter', { shift: true }),
    },
  ),
  edit(
    'score/semitone-up',
    'up',
    { type: 'shift', semitones: 1 },
    {
      staffOnlyKeys: true,
      keys: key('ArrowUp', '↑', { alt: true, shift: true }),
      state: shifts,
    },
  ),
  edit(
    'score/semitone-down',
    'down',
    { type: 'shift', semitones: -1 },
    {
      staffOnlyKeys: true,
      keys: key('ArrowDown', '↓', { alt: true, shift: true }),
      state: shifts,
    },
  ),
  edit(
    'score/octave-up',
    'octaveUp',
    { type: 'shift', semitones: 12 },
    {
      staffOnlyKeys: true,
      keys: key('ArrowUp', '↑', { mod: true, alt: true }),
      state: shifts,
    },
  ),
  edit(
    'score/octave-down',
    'octaveDown',
    { type: 'shift', semitones: -12 },
    {
      staffOnlyKeys: true,
      keys: key('ArrowDown', '↓', { mod: true, alt: true }),
      state: shifts,
    },
  ),
  edit(
    'score/step-up',
    'stepUp',
    { type: 'step', steps: 1 },
    {
      staffOnlyKeys: true,
      keys: key('ArrowUp', '↑', { alt: true }),
      state: steps,
    },
  ),
  edit(
    'score/step-down',
    'stepDown',
    { type: 'step', steps: -1 },
    {
      staffOnlyKeys: true,
      keys: key('ArrowDown', '↓', { alt: true }),
      state: steps,
    },
  ),
  edit('score/into-key', 'intoKey', { type: 'intoKey' }, { state: needsNote }),
  ...flagCommands,
  ...spanFlagCommands,
  edit(
    'score/remove-accidentals',
    'removeAccidentals',
    { type: 'removeAccidentals' },
    {
      state: (editor) =>
        when(carriesAccidentals(editor.draft, notesEdited(editor)), 'reason.noAccidentals'),
    },
  ),
  edit(
    'score/stem-up',
    'stemUp',
    { type: 'stem', side: 'up' },
    {
      state: (editor) => when(editor.mark === null && flippable(editor), 'reason.chooseNote'),
    },
  ),
  edit(
    'score/stem-down',
    'stemDown',
    { type: 'stem', side: 'down' },
    {
      state: (editor) => when(editor.mark === null && flippable(editor), 'reason.chooseNote'),
    },
  ),
  ...beamCommands,
  edit(
    'score/beam-auto',
    'beams.auto',
    { type: 'beam', beam: null },
    {
      state: (editor) => when(beamMarked(editor), 'reason.noBeamMarks'),
    },
  ),
  edit('score/halve', 'halve', { type: 'scale', by: 0.5 }, { state: scaled(0.5) }),
  edit('score/double', 'double', { type: 'scale', by: 2 }, { state: scaled(2) }),
  edit(
    'score/regroup',
    'regroup',
    { type: 'regroup' },
    {
      state: (editor) =>
        when(beamMarked(editor), spelt(editor) ? 'reason.grouped' : 'reason.chooseNote'),
    },
  ),
  edit('score/requantize', 'requantize', { type: 'requantize' }, { state: needsStaff }),
  edit(
    'score/extend-to-next',
    'extendToNext',
    { type: 'meetNext', fit: 'extend' },
    {
      state: meets('extend'),
    },
  ),
  edit(
    'score/shorten-to-next',
    'shortenToNext',
    { type: 'meetNext', fit: 'shorten' },
    {
      state: meets('shorten'),
    },
  ),
  edit(
    'score/rhythm-slash',
    'rhythmSlashes',
    { type: 'rhythmSlash' },
    {
      state: (editor) => {
        const notes = spellNotesAcross(editor)
        return when(notes.length > 0, 'reason.chooseNote', carriesRhythmSlash(notes))
      },
    },
  ),
  edit('score/invert', 'invert', { type: 'invert' }, { state: needsNotes }),
  edit('score/retrograde', 'retrograde', { type: 'retrograde' }, { state: needsNotes }),
  edit(
    'score/rotate-left',
    'rotateLeft',
    { type: 'rotate', by: 1 },
    {
      state: (editor) => when(rotatable(notesEdited(editor)), 'reason.chooseNotes'),
    },
  ),
  edit(
    'score/rotate-right',
    'rotateRight',
    { type: 'rotate', by: -1 },
    {
      state: (editor) => when(rotatable(notesEdited(editor)), 'reason.chooseNotes'),
    },
  ),
  page(
    'score/transform-scale',
    'transformScale.title',
    { type: 'transformScale' },
    {
      state: needsNote,
    },
  ),
  page('score/map-pitches', 'mapPitches.title', { type: 'mapPitches' }, { state: needsNote }),
  edit(
    'score/explode',
    'explode',
    { type: 'explode' },
    {
      state: (editor) => when(canExplode(editor), 'reason.chooseNotes'),
    },
  ),
  edit(
    'score/implode',
    'implode',
    { type: 'implode' },
    {
      state: (editor) => when(canImplode(editor), 'reason.chooseNotes'),
    },
  ),
  edit(
    'score/close-score',
    'choirStaves.close',
    { type: 'closeScore' },
    { state: ({ draft }) => when(canCloseScore(draft), 'reason.noOpenChoir') },
  ),
  edit(
    'score/open-score',
    'choirStaves.open',
    { type: 'openScore' },
    { state: ({ draft }) => when(canOpenScore(draft), 'reason.noClosedChoir') },
  ),
  edit(
    'score/reduce-to-piano',
    'choirStaves.reduce',
    { type: 'reduceToPiano' },
    { state: ({ draft }) => when(canReduceToPiano(draft), 'reason.noReduction') },
  ),
  ...noteheadCommands,
  edit(
    'score/chord-brackets',
    'chordBrackets',
    { type: 'chordLook', look: 'bracketed' },
    {
      state: chordLooks('bracketed'),
    },
  ),
  edit(
    'score/hide-chord',
    'hide',
    { type: 'chordLook', look: 'hidden' },
    {
      description: 'shortcuts.hideChord',
      state: chordLooks('hidden'),
    },
  ),
  edit(
    'score/answer-chord',
    'answer.mark',
    { type: 'chordLook', look: 'answer' },
    {
      description: 'shortcuts.answerChord',
      state: chordLooks('answer'),
    },
  ),
  edit(
    'score/realize',
    'realizeChords',
    { type: 'realize' },
    {
      state: (editor) => when(canRealizeChords(editor), 'reason.noChordSymbols'),
    },
  ),
  edit(
    'score/name-chords',
    'nameChords',
    { type: 'nameChords' },
    {
      state: (editor) => when(canNameChords(editor), 'reason.noChordToName'),
    },
  ),
  edit(
    'score/name-chords-every-bar',
    'nameChordsEveryBar',
    { type: 'nameChords', everyBar: true },
    { state: (editor) => when(canNameChords(editor), 'reason.noChordToName') },
  ),
  edit(
    'score/fill-slashes',
    'fillSlashes',
    { type: 'slashes' },
    {
      state: (editor) => when(canFillSlashes(editor), 'reason.noEmptyBar'),
    },
  ),
  edit(
    'score/text-box',
    'words.boxed',
    { type: 'textBox' },
    {
      state: (editor) => texted(editor, chosenMarks(editor)?.textBox === true),
    },
  ),
  ...CHARACTER_FLAGS.map(({ flag, label }) =>
    edit(
      `score/${flag}`,
      label,
      { type: 'characterFlag', flag },
      {
        state: (editor) =>
          texted(editor, characterFlagsOf(chosenMarks(editor), editor.draft.styles).has(flag)),
      },
    ),
  ),
  ...TEXT_FLAGS.map(({ flag, id, label }) =>
    edit(
      id,
      label,
      { type: 'textFlag', flag },
      {
        state: (editor) => texted(editor, chosenMarks(editor)?.[flag] === true),
      },
    ),
  ),
  ...exchangeCommands,
  ...moveToVoiceCommands,
  edit('score/swap-staves', 'voice.swapStaves', { type: 'swapHands' }, { state: swapsStaves }),
  edit(
    'score/to-staff-above',
    'voice.toStaffAbove',
    { type: 'moveToStaff', by: -1 },
    { state: movesToStaff('above') },
  ),
  edit(
    'score/to-staff-below',
    'voice.toStaffBelow',
    { type: 'moveToStaff', by: 1 },
    { state: movesToStaff('below') },
  ),
  ...DIVISIONS.map((parts) =>
    edit(
      `score/divisi-${parts}`,
      'divisi.divide',
      { type: 'divisi', parts },
      {
        values: { count: parts },
        state: (editor) => shownIf(divides(editor)),
      },
    ),
  ),
  edit(
    'score/unison',
    'divisi.unison',
    { type: 'unison' },
    {
      state: (editor) => shownIf(divides(editor)),
    },
  ),
  edit(
    'score/intensity-up',
    'intensity.up',
    { type: 'intensity', direction: 1 },
    {
      state: (editor) => shownIf(editor.mark?.kind === 'dynamic'),
    },
  ),
  edit(
    'score/intensity-down',
    'intensity.down',
    { type: 'intensity', direction: -1 },
    {
      state: (editor) => shownIf(editor.mark?.kind === 'dynamic'),
    },
  ),
  page(
    'score/align-dynamics',
    'intensity.align',
    { type: 'alignDynamics' },
    {
      state: (editor) => shownIf(editor.mark?.kind === 'dynamic' && dynamicsChosen(editor) > 1),
    },
  ),
  page('score/properties', 'properties.label', { type: 'properties' }),
  edit('score/chorus', 'lyrics.chorus', { type: 'chorus' }, { state: singingChorus }),
  edit('score/verse-down', 'lyrics.verseDown', { type: 'lyricVerse', by: 1 }, { state: sings }),
  edit('score/verse-up', 'lyrics.verseUp', { type: 'lyricVerse', by: -1 }, { state: sings }),
  page(
    'score/lasso',
    'lasso.label',
    { type: 'lasso' },
    {
      description: 'lasso.tip',
      state: (_, at) => recordingBlocks(toggled(at.lasso), at),
    },
  ),
  page(
    'score/hand',
    'status.hand',
    { type: 'hand' },
    {
      scope: 'view',
      keys: key('KeyH', 'H'),
    },
  ),
  page(
    'score/zoom-in',
    'music:sheet.canvas.zoomIn',
    { type: 'zoomIn' },
    {
      scope: 'view',
      keys: key('KeyZ', 'Z', { repeat: true }),
    },
  ),
  page(
    'score/zoom-out',
    'music:sheet.canvas.zoomOut',
    { type: 'zoomOut' },
    {
      scope: 'view',
      keys: key('KeyX', 'X', { repeat: true }),
    },
  ),
  page(
    'score/score-menu',
    'scoreMenu.open',
    { type: 'scoreMenu' },
    {
      scope: 'view',
      keys: key('F10', 'F10', { shift: true }),
      also: [{ code: 'ContextMenu', cap: 'ContextMenu' }],
    },
  ),
] as const satisfies readonly Command[]

export type CommandId = (typeof COMMAND_LIST)[number]['id']

const BY_ID: ReadonlyMap<string, Command> = new Map(COMMAND_LIST.map((each) => [each.id, each]))

export function commandOf(id: CommandId): Command {
  const found = BY_ID.get(id)
  if (!found) throw new Error(`No command ${id}`)
  return found
}

const EDITS: ReadonlyMap<string, CommandId> = new Map(
  COMMAND_LIST.flatMap((each) =>
    'edit' in each && typeof each.edit !== 'function'
      ? [[JSON.stringify(each.edit), each.id] as const]
      : [],
  ).toReversed(),
)

export const commandFor = (action: EditorAction): CommandId | undefined =>
  EDITS.get(JSON.stringify(action))

export const isCommandId = (id: string): id is CommandId => BY_ID.has(id)

type CommandDoes = { readonly edit: EditorAction } | { readonly page: PageAct }

export function commandDoes(command: Command, via: CommandVia): CommandDoes {
  if ('page' in command) return { page: command.page }
  return { edit: typeof command.edit === 'function' ? command.edit(via) : command.edit }
}

export function commandState(id: CommandId, editor: EditorState, at: PageState): CommandState {
  return commandOf(id).state?.(editor, at) ?? OPEN
}

export const DEFAULT_SCOPE: ShortcutScope = 'screen'

export const scopeOf = (command: Command): ShortcutScope => command.scope ?? DEFAULT_SCOPE

export interface EditorKeys {
  readonly letters: EditorLetters
  readonly mac: boolean
  readonly chosen?: ChosenKeys
}
