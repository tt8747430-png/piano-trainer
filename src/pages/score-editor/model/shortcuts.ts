import type { EditorLetters } from '@/entities/settings'
import { type CaretMove, type ChosenValue, type EditorAction } from '@/features/edit-score'
import { type Layer } from '@/entities/piece'
import { OCTAVE_DOWN, OCTAVE_UP, TYPING_START, typedKey } from '@/shared/lib'
import { LETTERS, type Articulation, type Letter } from '@/shared/lib/music'
import { matches, modHeld, modifierCaps, type KeyPress } from '@/shared/lib/shortcuts'
import type { TupletCount } from '@/shared/lib/notation'
import type { SheetField } from '@/widgets/score-view'

export type EditorShortcut =
  | EditorAction
  | { readonly type: 'field'; readonly field: SheetField['kind'] }
  | { readonly type: 'goTo' }
  | { readonly type: 'scrub'; readonly direction: -1 | 1 }
  | { readonly type: 'play' }
  | { readonly type: 'replay' }
  | { readonly type: 'playFromStart' }
  | { readonly type: 'escape' }
  | { readonly type: 'stop'; readonly what: 'slur' | 'hairpin' }

export interface EditorKeys {
  readonly letters: EditorLetters
  readonly mac: boolean
}

interface ToolCombo {
  readonly code: string
  readonly cap: string
  readonly shift?: true
  readonly mod?: true
  readonly alt?: true
}

interface ToolShortcut extends ToolCombo {
  readonly does: EditorShortcut
  readonly offMac?: ToolCombo
  readonly piano?: ToolCombo | null
}

const tuplet = (num: TupletCount): ToolShortcut => ({
  code: `Digit${num}`,
  cap: String(num),
  shift: true,
  does: { type: 'tuplet', num },
})

const value = (chosen: ChosenValue['value'], digit: number): ToolShortcut => ({
  code: `Digit${digit}`,
  cap: String(digit),
  does: { type: 'value', value: chosen },
})

const articulation = (
  code: string,
  cap: string,
  chosen: Extract<
    Articulation,
    | 'accent'
    | 'staccato'
    | 'marcato'
    | 'stress'
    | 'staccatissimo'
    | 'tenuto'
    | 'portato'
    | 'unstress'
  >,
  shift?: true,
): ToolShortcut => ({
  code,
  cap,
  ...(shift && { shift }),
  does: { type: 'mark', mark: { kind: 'articulation', articulation: chosen } },
})

export const TOOL_SHORTCUTS = {
  hundredTwentyEighth: value(128, 1),
  sixtyFourth: value(64, 2),
  thirtySecond: value(32, 3),
  sixteenth: value(16, 4),
  eighth: value(8, 5),
  quarter: value(4, 6),
  half: value(2, 7),
  whole: value(1, 8),
  breve: value(0.5, 9),
  dot: { code: 'Period', cap: '.', does: { type: 'dot' } },
  cycleDots: { code: 'Period', cap: '.', alt: true, does: { type: 'cycleDots' } },
  restInput: { code: 'Comma', cap: ',', does: { type: 'restInput' } },
  tie: {
    code: 'KeyT',
    cap: 'T',
    does: { type: 'tie' },
    piano: { code: 'KeyT', cap: 'T', alt: true },
  },
  tuplet2: tuplet(2),
  tuplet3: tuplet(3),
  tuplet4: tuplet(4),
  tuplet5: tuplet(5),
  tuplet6: tuplet(6),
  tuplet7: tuplet(7),
  tuplet8: tuplet(8),
  typeTuplet: {
    code: 'Semicolon',
    cap: ';',
    does: { type: 'field', field: 'tuplet' },
    piano: { code: 'Semicolon', cap: ';', shift: true },
  },
  endTuplet: {
    code: 'Semicolon',
    cap: ':',
    shift: true,
    does: { type: 'endTuplet' },
    piano: null,
  },
  grace: { code: 'Slash', cap: '/', does: { type: 'grace' } },
  acciaccatura: {
    code: 'Slash',
    cap: '/',
    alt: true,
    does: { type: 'grace', kind: 'acciaccatura' },
  },
  natural: { code: 'Digit0', cap: '0', does: { type: 'accidental', accidental: 0 } },
  flat: { code: 'Minus', cap: '−', does: { type: 'accidental', accidental: -1 } },
  sharp: { code: 'Equal', cap: '=', does: { type: 'accidental', accidental: 1 } },
  respell: { code: 'Equal', cap: '=', alt: true, does: { type: 'respell' } },
  respellBelow: { code: 'Minus', cap: '−', alt: true, does: { type: 'respell', direction: -1 } },
  courtesy: { code: 'Equal', cap: '=', alt: true, shift: true, does: { type: 'courtesy' } },
  accent: articulation('BracketLeft', '[', 'accent'),
  staccato: articulation('BracketRight', ']', 'staccato'),
  marcato: {
    ...articulation('Quote', '’', 'marcato'),
    piano: { code: 'Quote', cap: '’', alt: true },
  },
  stress: articulation('BracketLeft', '{', 'stress', true),
  staccatissimo: articulation('BracketRight', '}', 'staccatissimo', true),
  tenuto: articulation('Backslash', '\\', 'tenuto'),
  portato: articulation('Backslash', '|', 'portato', true),
  unstress: articulation('Quote', '"', 'unstress', true),
  repeat: {
    code: 'KeyR',
    cap: 'R',
    does: { type: 'repeat' },
    piano: { code: 'KeyR', cap: 'R', shift: true, alt: true },
  },
  scissors: {
    code: 'KeyU',
    cap: 'U',
    does: { type: 'scissors' },
    piano: { code: 'KeyU', cap: 'U', shift: true },
  },
  scissorsEvery: { code: 'KeyU', cap: 'U', alt: true, does: { type: 'scissors', every: true } },
  renameChord: { code: 'KeyK', cap: 'K', shift: true, alt: true, does: { type: 'renameChord' } },
  slur: {
    code: 'KeyS',
    cap: 'S',
    does: { type: 'line', line: 'slur' },
    piano: { code: 'KeyS', cap: 'S', shift: true },
  },
  stopSlur: {
    code: 'KeyS',
    cap: 'S',
    shift: true,
    does: { type: 'stop', what: 'slur' },
    piano: null,
  },
  flip: { code: 'KeyF', cap: 'F', alt: true, does: { type: 'flip' } },
  hide: { code: 'KeyH', cap: 'H', shift: true, mod: true, does: { type: 'hide' } },
  answer: { code: 'KeyH', cap: 'H', alt: true, mod: true, does: { type: 'answer' } },
  resetPosition: {
    code: 'KeyP',
    cap: 'P',
    shift: true,
    mod: true,
    does: { type: 'resetPosition' },
  },
  cresc: { code: 'Comma', cap: '<', shift: true, does: { type: 'line', line: 'cresc' } },
  dim: { code: 'Period', cap: '>', shift: true, does: { type: 'line', line: 'dim' } },
  messa: {
    code: 'Comma',
    cap: '<',
    shift: true,
    alt: true,
    does: { type: 'line', line: 'messa' },
  },
  stopHairpin: { code: 'Slash', cap: '?', shift: true, does: { type: 'stop', what: 'hairpin' } },
  '8va': { code: 'Digit8', cap: '8', shift: true, mod: true, does: { type: 'line', line: '8va' } },
  '8vb': { code: 'Digit9', cap: '9', shift: true, mod: true, does: { type: 'line', line: '8vb' } },
  trill: {
    code: 'KeyT',
    cap: 'T',
    shift: true,
    alt: true,
    does: { type: 'mark', mark: { kind: 'ornament', ornament: 'trill' } },
  },
  pedal: {
    code: 'KeyP',
    cap: 'P',
    shift: true,
    alt: true,
    does: { type: 'mark', mark: { kind: 'pedal', pedal: 'down' } },
  },
  barAfter: { code: 'Enter', cap: 'Enter', alt: true, does: { type: 'bars', edit: 'insert' } },
  barEnd: {
    code: 'Enter',
    cap: 'Enter',
    shift: true,
    mod: true,
    does: { type: 'bars', edit: 'insertEnd' },
  },
  barDelete: {
    code: 'Backspace',
    cap: 'Backspace',
    mod: true,
    does: { type: 'bars', edit: 'delete' },
  },
  removeTime: {
    code: 'Delete',
    cap: 'Delete',
    mod: true,
    does: { type: 'removeTime' },
  },
  newLine: {
    code: 'KeyS',
    cap: 'S',
    mod: true,
    alt: true,
    does: { type: 'bars', edit: 'newLine' },
  },
  repeatStart: {
    code: 'BracketLeft',
    cap: '[',
    shift: true,
    alt: true,
    does: { type: 'barMarks', choice: 'repeatStart' },
  },
  repeatEnd: {
    code: 'BracketRight',
    cap: ']',
    shift: true,
    alt: true,
    does: { type: 'barMarks', choice: 'repeatEnd' },
  },
  rehearsalMark: {
    code: 'KeyA',
    cap: 'A',
    shift: true,
    does: { type: 'barMarks', choice: 'rehearsalMark' },
  },
  scrubBack: {
    code: 'BracketLeft',
    cap: '[',
    mod: true,
    alt: true,
    does: { type: 'scrub', direction: -1 },
  },
  scrubOn: {
    code: 'BracketRight',
    cap: ']',
    mod: true,
    alt: true,
    does: { type: 'scrub', direction: 1 },
  },
  insert: {
    code: 'KeyI',
    cap: 'I',
    does: { type: 'insert' },
    piano: { code: 'Insert', cap: 'Insert' },
  },
  chordInput: {
    code: 'KeyQ',
    cap: 'Q',
    does: { type: 'mode', mode: 'chord' },
    piano: { code: 'KeyQ', cap: 'Q', alt: true },
  },
  lockDuration: {
    code: 'KeyL',
    cap: 'L',
    does: { type: 'mode', mode: 'pitches' },
    piano: { code: 'KeyL', cap: 'L', alt: true },
  },
  forceInput: {
    code: 'KeyO',
    cap: 'O',
    does: { type: 'forceInput' },
    piano: { code: 'KeyO', cap: 'O', alt: true },
  },
  pitchFirst: {
    code: 'KeyK',
    cap: 'K',
    does: { type: 'pitchFirst' },
    piano: { code: 'KeyK', cap: 'K', alt: true },
  },
  startInput: { code: 'KeyN', cap: 'N', shift: true, does: { type: 'noteInput', on: true } },
  insertScope: { code: 'KeyI', cap: 'I', alt: true, does: { type: 'insertScope' } },
  nextHere: {
    code: 'Tab',
    cap: 'Tab',
    alt: true,
    offMac: { code: 'Period', cap: '.', mod: true, alt: true },
    does: { type: 'markHere', direction: 1 },
  },
  previousHere: {
    code: 'Tab',
    cap: 'Tab',
    alt: true,
    shift: true,
    offMac: { code: 'Comma', cap: ',', mod: true, alt: true },
    does: { type: 'markHere', direction: -1 },
  },
  bothStaves: { code: 'ArrowDown', cap: '↓', shift: true, does: { type: 'bothStaves' } },
  lockCaret: { code: 'KeyI', cap: 'I', alt: true, shift: true, does: { type: 'lockCaret' } },
  textSystem: { code: 'KeyX', cap: 'X', shift: true, alt: true, does: { type: 'textSystem' } },
  nextVoice: {
    code: 'KeyV',
    cap: 'V',
    does: { type: 'voice' },
    piano: { code: 'KeyV', cap: 'V', shift: true },
  },
  newVoice: {
    code: 'KeyV',
    cap: 'V',
    shift: true,
    does: { type: 'voice', create: 'voice' },
    piano: null,
  },
  newSlashVoice: {
    code: 'KeyV',
    cap: 'V',
    shift: true,
    alt: true,
    does: { type: 'voice', create: 'slash' },
    piano: null,
  },
  crossUp: {
    code: 'KeyN',
    cap: 'N',
    does: { type: 'cross', to: 'upper' },
    piano: { code: 'ArrowUp', cap: '↑', mod: true, shift: true },
  },
  crossDown: {
    code: 'KeyM',
    cap: 'M',
    does: { type: 'cross', to: 'lower' },
    piano: { code: 'ArrowDown', cap: '↓', mod: true, shift: true },
  },
  play: { code: 'KeyP', cap: 'P', does: { type: 'play' }, piano: null },
  replay: { code: 'Space', cap: 'Space', shift: true, does: { type: 'replay' } },
  playFromStart: {
    code: 'Space',
    cap: 'Space',
    shift: true,
    alt: true,
    does: { type: 'playFromStart' },
  },
  chord: { code: 'KeyQ', cap: 'Q', shift: true, does: { type: 'field', field: 'chord' } },
  lyrics: { code: 'KeyL', cap: 'L', shift: true, does: { type: 'field', field: 'lyrics' } },
  fingering: { code: 'KeyF', cap: 'F', shift: true, does: { type: 'field', field: 'fingering' } },
  dynamic: { code: 'KeyD', cap: 'D', shift: true, does: { type: 'field', field: 'dynamic' } },
  figures: { code: 'KeyG', cap: 'G', shift: true, does: { type: 'field', field: 'figures' } },
  typeTempo: { code: 'KeyT', cap: 'T', shift: true, does: { type: 'field', field: 'tempo' } },
  typeKey: { code: 'KeyK', cap: 'K', shift: true, does: { type: 'field', field: 'key' } },
  typeTechniques: {
    code: 'KeyP',
    cap: 'P',
    shift: true,
    does: { type: 'field', field: 'techniques' },
  },
  typeOrnaments: {
    code: 'KeyO',
    cap: 'O',
    shift: true,
    does: { type: 'field', field: 'ornaments' },
  },
  typeRepeats: { code: 'KeyR', cap: 'R', shift: true, does: { type: 'field', field: 'repeats' } },
  typeClef: { code: 'KeyC', cap: 'C', shift: true, does: { type: 'field', field: 'clef' } },
  typeHolds: { code: 'KeyH', cap: 'H', shift: true, does: { type: 'field', field: 'holds' } },
  typeBars: { code: 'KeyB', cap: 'B', shift: true, does: { type: 'field', field: 'bars' } },
  typeMoveBy: {
    code: 'KeyL',
    cap: 'L',
    alt: true,
    shift: true,
    does: { type: 'field', field: 'moveBy' },
  },
  typeInterval: { code: 'KeyI', cap: 'I', shift: true, does: { type: 'field', field: 'interval' } },
  typeTime: { code: 'KeyM', cap: 'M', shift: true, does: { type: 'field', field: 'time' } },
  annotation: { code: 'KeyX', cap: 'X', shift: true, does: { type: 'field', field: 'text' } },
  numeral: { code: 'KeyK', cap: 'K', shift: true, mod: true, does: { type: 'numeral' } },
} as const satisfies Readonly<Record<string, ToolShortcut>>
export type Tool = keyof typeof TOOL_SHORTCUTS
export const isTool = (name: string): name is Tool => Object.hasOwn(TOOL_SHORTCUTS, name)

const TOOLS: readonly ToolShortcut[] = Object.values(TOOL_SHORTCUTS)

const playsThePiano = (combo: ToolCombo): boolean =>
  !combo.shift &&
  !combo.mod &&
  !combo.alt &&
  (/^Key[A-Z]$/.test(combo.code) ||
    combo.code === OCTAVE_DOWN ||
    combo.code === OCTAVE_UP ||
    typedKey(combo.code, TYPING_START) !== null)

function comboOf(tool: ToolShortcut, letters: EditorLetters): ToolCombo | null {
  if (letters === 'dorico') return tool
  if (tool.piano !== undefined) return tool.piano
  return playsThePiano(tool) ? null : tool
}

const platformCombo = (tool: ToolShortcut, { mac, letters }: EditorKeys): ToolCombo | null =>
  !mac && tool.offMac ? tool.offMac : comboOf(tool, letters)

function toolOf(press: KeyPress, keys: EditorKeys): ToolShortcut | undefined {
  return TOOLS.find((tool) => {
    const combo = platformCombo(tool, keys)
    return combo !== null && matches(press, combo, keys.mac)
  })
}

export function toolCaps(tool: Tool, keys: EditorKeys): readonly string[] {
  const combo = platformCombo(TOOL_SHORTCUTS[tool], keys)
  if (combo === null) return []
  const caps = modifierCaps(keys.mac)
  return [
    ...(combo.mod ? [caps.mod] : []),
    ...(combo.alt ? [caps.alt] : []),
    ...(combo.shift ? [caps.shift] : []),
    combo.cap,
  ]
}

const KEYPAD: Readonly<Record<string, EditorShortcut>> = {
  Numpad1: { type: 'value', value: 128 },
  Numpad2: { type: 'value', value: 64 },
  Numpad3: { type: 'value', value: 32 },
  Numpad4: { type: 'value', value: 16 },
  Numpad5: { type: 'value', value: 8 },
  Numpad6: { type: 'value', value: 4 },
  Numpad7: { type: 'value', value: 2 },
  Numpad8: { type: 'value', value: 1 },
  Numpad9: { type: 'value', value: 0.5 },
  Numpad0: { type: 'accidental', accidental: 0 },
  NumpadEqual: { type: 'accidental', accidental: 1 },
  NumpadSubtract: { type: 'accidental', accidental: -1 },
  NumpadDecimal: { type: 'dot' },
  NumpadDivide: { type: 'grace' },
  Insert: { type: 'insert' },
}

const KEYPAD_WITH_ALT: Readonly<Record<string, EditorShortcut>> = {
  NumpadDecimal: { type: 'cycleDots' },
  NumpadDivide: { type: 'grace', kind: 'acciaccatura' },
  NumpadEqual: { type: 'respell' },
  NumpadSubtract: { type: 'respell', direction: -1 },
}

export interface EditorAt {
  readonly layer: Layer
  readonly caretShown: boolean
  readonly selecting?: boolean
}

function letterPitch(
  press: KeyPress,
  { caretShown }: EditorAt,
  { letters, mac }: EditorKeys,
): EditorShortcut | null {
  if (letters !== 'dorico') return null
  const letter = LETTERS.find((each: Letter) => press.code === `Key${each}`)
  if (letter === undefined) return null
  const { shiftKey: shift, altKey: alt, metaKey: meta, ctrlKey: ctrl } = press
  if (!shift && !alt && !meta && !ctrl)
    return !caretShown && letter === 'F'
      ? { type: 'flip' }
      : { type: 'pitch', letter, toward: 'near' }
  if (shift && alt && !meta && !ctrl) return { type: 'pitch', letter, toward: 'above' }
  const below = mac ? ctrl && !meta && !alt && !shift : ctrl && alt && !meta && !shift
  return below ? { type: 'pitch', letter, toward: 'below' } : null
}

const isInputMode = (shortcut: EditorShortcut): boolean =>
  shortcut.type === 'mode' || shortcut.type === 'insert'

const CLIP_EDITS = { KeyC: 'copy', KeyX: 'cut', KeyV: 'paste' } as const
const isClipKey = (code: string): code is keyof typeof CLIP_EDITS => Object.hasOwn(CLIP_EDITS, code)

export function shortcutOf(press: KeyPress, at: EditorAt, keys: EditorKeys): EditorShortcut | null {
  const { layer } = at
  const pitch = letterPitch(press, at, keys)
  if (pitch) return layer === 'chords' && pitch.type === 'pitch' ? null : pitch
  const mod = modHeld(press, keys.mac)
  if (mod && !press.altKey) {
    if (press.code === 'KeyZ') return { type: press.shiftKey ? 'redo' : 'undo' }
    if (press.code === 'KeyY' && !press.shiftKey) return { type: 'redo' }
    if (isClipKey(press.code)) return { type: 'clip', edit: CLIP_EDITS[press.code] }
    if (press.code === 'KeyA') return { type: press.shiftKey ? 'selectMore' : 'selectAll' }
    if (press.code === 'KeyG' && !press.shiftKey) return { type: 'goTo' }
    if (press.code === 'KeyD' && !press.shiftKey) return { type: 'deselect' }
  }
  if (press.altKey && !mod && !press.shiftKey) {
    if (press.code === 'BracketLeft') return { type: 'grid', direction: -1 }
    if (press.code === 'BracketRight') return { type: 'grid', direction: 1 }
  }
  if (!mod && !press.shiftKey) {
    const keypad = (press.altKey ? KEYPAD_WITH_ALT : KEYPAD)[press.code]
    if (keypad) return isInputMode(keypad) && layer === 'chords' ? null : keypad
  }
  const vertical = press.key === 'ArrowUp' ? 1 : press.key === 'ArrowDown' ? -1 : 0
  const tool = toolOf(press, keys)
  if (vertical !== 0 && press.shiftKey && !press.altKey && at.selecting && !(mod && tool))
    return { type: 'reachStaff', direction: vertical, far: mod }
  if (tool) return isInputMode(tool.does) && layer === 'chords' ? null : tool.does
  const interval = /^Digit([2-8])$/.exec(press.code)?.[1]
  if (press.altKey && !mod && interval && layer !== 'chords')
    return { type: 'interval', steps: (Number(interval) - 1) * (press.shiftKey ? -1 : 1) }
  const move = (by: CaretMove, direction: -1 | 1): EditorShortcut => ({
    type: 'move',
    by,
    direction,
    extend: press.shiftKey,
  })
  switch (press.key) {
    case 'ArrowLeft':
    case 'ArrowRight': {
      const direction = press.key === 'ArrowLeft' ? -1 : 1
      if (press.altKey) {
        if (layer === 'chords') return null
        if (mod)
          return press.shiftKey
            ? { type: 'lengthen', steps: direction, byValue: true }
            : { type: 'swap', direction }
        return press.shiftKey
          ? { type: 'lengthen', steps: direction }
          : { type: 'markStep', direction }
      }
      return move(mod ? 'bar' : 'step', direction)
    }
    case 'Home':
      return move('end', -1)
    case 'End':
      return move('end', 1)
    case 'ArrowUp':
    case 'ArrowDown': {
      const direction = press.key === 'ArrowUp' ? 1 : -1
      if (mod && press.altKey && press.shiftKey) return { type: 'voiceStep', direction }
      if (press.altKey) {
        if (layer === 'chords') return null
        if (mod) return { type: 'shift', semitones: direction * 12 }
        return press.shiftKey
          ? { type: 'shift', semitones: direction }
          : { type: 'step', steps: direction }
      }
      if (mod) return press.shiftKey ? null : { type: 'staff', direction }
      if (press.shiftKey) return null
      return { type: 'chordNote', direction, onward: true }
    }
    case 'Backspace':
      return mod ? null : { type: 'delete', back: true }
    case 'Delete':
      return mod ? null : { type: 'delete' }
    case 'Escape':
      return mod ? null : { type: 'escape' }
    case 'Enter':
      if (mod || press.altKey) return null
      return { type: 'noteInput', line: press.shiftKey ? -1 : 1 }
  }
  return null
}
