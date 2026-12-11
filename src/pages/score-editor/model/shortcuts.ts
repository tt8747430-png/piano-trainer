import type { CaretMove, ChosenValue, EditorAction, Layer } from '@/features/score-editor'
import { modifierCaps, type KeyPress } from '@/shared/lib/shortcuts'
import type { TupletCount } from '@/shared/lib/notation'
import type { SheetField } from '@/widgets/score-sheet'

export type EditorShortcut =
  | EditorAction
  | { readonly type: 'field'; readonly field: SheetField['kind'] }
  | { readonly type: 'goTo' }
  | { readonly type: 'scrub'; readonly direction: -1 | 1 }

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

export const TOOL_SHORTCUTS = {
  whole: value(1, 1),
  half: value(2, 2),
  quarter: value(4, 3),
  eighth: value(8, 4),
  sixteenth: value(16, 5),
  thirtySecond: value(32, 6),
  sixtyFourth: value(64, 7),
  rest: { code: 'Digit8', cap: '8', does: { type: 'rest' } },
  repeat: { code: 'KeyR', cap: 'R', shift: true, does: { type: 'repeat' } },
  scissors: { code: 'KeyU', cap: 'U', shift: true, does: { type: 'scissors' } },
  scissorsEvery: { code: 'KeyU', cap: 'U', alt: true, does: { type: 'scissors', every: true } },
  grace: { code: 'Digit9', cap: '9', does: { type: 'grace', kind: 'appoggiatura' } },
  acciaccatura: {
    code: 'Digit9',
    cap: '9',
    shift: true,
    does: { type: 'grace', kind: 'acciaccatura' },
  },
  natural: { code: 'Digit0', cap: '0', does: { type: 'accidental', accidental: 0 } },
  sharp: { code: 'Equal', cap: '=', does: { type: 'accidental', accidental: 1 } },
  flat: { code: 'Minus', cap: '−', does: { type: 'accidental', accidental: -1 } },
  respell: { code: 'KeyJ', cap: 'J', shift: true, does: { type: 'respell' } },
  renameChord: { code: 'KeyK', cap: 'K', shift: true, does: { type: 'renameChord' } },
  courtesy: { code: 'Equal', cap: '=', alt: true, does: { type: 'courtesy' } },
  dot: { code: 'Period', cap: '.', does: { type: 'dot' } },
  doubleDot: { code: 'Period', cap: '.', alt: true, does: { type: 'dot', dots: 2 } },
  tie: { code: 'Comma', cap: ',', does: { type: 'tie' } },
  tuplet2: tuplet(2),
  tuplet3: tuplet(3),
  tuplet4: tuplet(4),
  tuplet5: tuplet(5),
  tuplet6: tuplet(6),
  tuplet7: tuplet(7),
  tuplet8: tuplet(8),
  slur: { code: 'KeyS', cap: 'S', shift: true, does: { type: 'line', line: 'slur' } },
  flip: { code: 'KeyX', cap: 'X', shift: true, does: { type: 'flip' } },
  hide: { code: 'KeyH', cap: 'H', shift: true, mod: true, does: { type: 'hide' } },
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
  '8va': { code: 'Digit8', cap: '8', shift: true, mod: true, does: { type: 'line', line: '8va' } },
  '8vb': { code: 'Digit9', cap: '9', shift: true, mod: true, does: { type: 'line', line: '8vb' } },
  trill: {
    code: 'KeyT',
    cap: 'T',
    shift: true,
    does: { type: 'mark', mark: { kind: 'ornament', ornament: 'trill' } },
  },
  pedal: {
    code: 'KeyP',
    cap: 'P',
    shift: true,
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
  newLine: { code: 'Enter', cap: 'Enter', mod: true, does: { type: 'bars', edit: 'newLine' } },
  repeatStart: {
    code: 'BracketLeft',
    cap: '[',
    does: { type: 'barMarks', choice: 'repeatStart' },
  },
  rehearsalLetter: {
    code: 'KeyA',
    cap: 'A',
    shift: true,
    does: { type: 'barMarks', choice: 'rehearsalMark' },
  },
  rehearsalMark: {
    code: 'KeyM',
    cap: 'M',
    alt: true,
    does: { type: 'barMarks', choice: 'rehearsalMark' },
  },
  repeatEnd: { code: 'BracketRight', cap: ']', does: { type: 'barMarks', choice: 'repeatEnd' } },
  scrubBack: { code: 'BracketLeft', cap: '[', shift: true, does: { type: 'scrub', direction: -1 } },
  scrubOn: { code: 'BracketRight', cap: ']', shift: true, does: { type: 'scrub', direction: 1 } },
  mode: { code: 'KeyI', cap: 'I', does: { type: 'mode' } },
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
  bothStaves: { code: 'KeyB', cap: 'B', alt: true, shift: true, does: { type: 'bothStaves' } },
  lockCaret: { code: 'KeyI', cap: 'I', alt: true, shift: true, does: { type: 'lockCaret' } },
  textSystem: { code: 'KeyX', cap: 'X', shift: true, alt: true, does: { type: 'textSystem' } },
  nextVoice: { code: 'KeyV', cap: 'V', shift: true, does: { type: 'voice' } },
  chord: { code: 'KeyK', cap: 'K', mod: true, does: { type: 'field', field: 'chord' } },
  lyrics: { code: 'KeyL', cap: 'L', mod: true, does: { type: 'field', field: 'lyrics' } },
  fingering: { code: 'KeyF', cap: 'F', shift: true, does: { type: 'field', field: 'fingering' } },
  dynamic: { code: 'KeyD', cap: 'D', shift: true, does: { type: 'field', field: 'dynamic' } },
  figures: { code: 'KeyG', cap: 'G', shift: true, does: { type: 'field', field: 'figures' } },
  typeTempo: {
    code: 'KeyT',
    cap: 'T',
    alt: true,
    shift: true,
    does: { type: 'field', field: 'tempo' },
  },
  typeKey: {
    code: 'KeyK',
    cap: 'K',
    alt: true,
    shift: true,
    does: { type: 'field', field: 'key' },
  },
  typeTechniques: {
    code: 'KeyP',
    cap: 'P',
    shift: true,
    alt: true,
    does: { type: 'field', field: 'techniques' },
  },
  typeOrnaments: {
    code: 'KeyO',
    cap: 'O',
    shift: true,
    alt: true,
    does: { type: 'field', field: 'ornaments' },
  },
  typeRepeats: {
    code: 'KeyR',
    cap: 'R',
    shift: true,
    alt: true,
    does: { type: 'field', field: 'repeats' },
  },
  typeTuplet: {
    code: 'Semicolon',
    cap: ';',
    shift: true,
    does: { type: 'field', field: 'tuplet' },
  },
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
  typeTime: {
    code: 'KeyM',
    cap: 'M',
    alt: true,
    shift: true,
    does: { type: 'field', field: 'time' },
  },
  annotation: { code: 'KeyE', cap: 'E', mod: true, does: { type: 'field', field: 'text' } },
  numeral: { code: 'KeyK', cap: 'K', shift: true, mod: true, does: { type: 'numeral' } },
} as const satisfies Readonly<Record<string, ToolShortcut>>
export type Tool = keyof typeof TOOL_SHORTCUTS
export const isTool = (name: string): name is Tool => Object.hasOwn(TOOL_SHORTCUTS, name)

const TOOLS: readonly ToolShortcut[] = Object.values(TOOL_SHORTCUTS)

const pressed = (press: KeyPress, combo: ToolCombo): boolean =>
  combo.code === press.code &&
  (combo.shift === true) === press.shiftKey &&
  (combo.alt === true) === press.altKey &&
  (combo.mod === true) === (press.metaKey || press.ctrlKey)

const toolOf = (press: KeyPress): ToolShortcut | undefined =>
  TOOLS.find(
    (tool) => pressed(press, tool) || (tool.offMac !== undefined && pressed(press, tool.offMac)),
  )

export function toolCaps(tool: Tool, mac: boolean): readonly string[] {
  const shortcut: ToolShortcut = TOOL_SHORTCUTS[tool]
  const combo = !mac && shortcut.offMac ? shortcut.offMac : shortcut
  const caps = modifierCaps(mac)
  return [
    ...(combo.mod ? [caps.mod] : []),
    ...(combo.alt ? [caps.alt] : []),
    ...(combo.shift ? [caps.shift] : []),
    combo.cap,
  ]
}

const KEYPAD: Readonly<Record<string, EditorShortcut>> = {
  Numpad1: { type: 'value', value: 32 },
  Numpad2: { type: 'value', value: 16 },
  Numpad3: { type: 'value', value: 8 },
  Numpad4: { type: 'value', value: 4 },
  Numpad5: { type: 'value', value: 2 },
  Numpad6: { type: 'value', value: 1 },
  Numpad0: { type: 'rest' },
  NumpadDecimal: { type: 'dot' },
  NumpadEnter: { type: 'tie' },
  Numpad7: { type: 'accidental', accidental: 0 },
  Numpad8: { type: 'accidental', accidental: 1 },
  Numpad9: { type: 'accidental', accidental: -1 },
  NumpadDivide: { type: 'mark', mark: { kind: 'articulation', articulation: 'accent' } },
  NumpadMultiply: { type: 'mark', mark: { kind: 'articulation', articulation: 'staccato' } },
  NumpadSubtract: { type: 'mark', mark: { kind: 'articulation', articulation: 'tenuto' } },
}

const CLIP_EDITS = { KeyC: 'copy', KeyX: 'cut', KeyV: 'paste' } as const
const isClipKey = (code: string): code is keyof typeof CLIP_EDITS => Object.hasOwn(CLIP_EDITS, code)

export function shortcutOf(press: KeyPress, layer: Layer): EditorShortcut | null {
  const mod = press.metaKey || press.ctrlKey
  if (mod) {
    if (press.code === 'KeyZ') return { type: press.shiftKey ? 'redo' : 'undo' }
    if (press.code === 'KeyY' && press.ctrlKey) return { type: 'redo' }
    if (isClipKey(press.code)) return { type: 'clip', edit: CLIP_EDITS[press.code] }
    if (press.code === 'KeyA' && !press.altKey)
      return { type: press.shiftKey ? 'selectMore' : 'selectAll' }
    if (press.code === 'KeyG' && !press.shiftKey && !press.altKey) return { type: 'goTo' }
  }
  if (press.altKey && !mod && !press.shiftKey) {
    if (press.code === 'BracketLeft') return { type: 'grid', direction: -1 }
    if (press.code === 'BracketRight') return { type: 'grid', direction: 1 }
  }
  const keypad = !mod && !press.altKey && !press.shiftKey ? KEYPAD[press.code] : undefined
  if (keypad) return keypad
  const tool = toolOf(press)
  if (tool) return tool.does.type === 'mode' && layer === 'chords' ? null : tool.does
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
        if (mod) return press.shiftKey ? null : { type: 'swap', direction }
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
      if (press.altKey && press.shiftKey && !mod) return { type: 'voiceStep', direction }
      if (press.altKey) return { type: mod ? 'staff' : 'chordNote', direction }
      if (layer === 'chords') return null
      if (mod && press.shiftKey) return { type: 'cross', to: direction > 0 ? 'upper' : 'lower' }
      if (mod) return { type: 'shift', semitones: direction * 12 }
      if (press.shiftKey) return { type: 'shift', semitones: direction }
      return { type: 'step', steps: direction }
    }
    case 'Backspace':
      return mod ? null : { type: 'delete', back: true }
    case 'Delete':
      return mod ? null : { type: 'delete' }
    case 'Escape':
      return mod ? null : { type: 'deselect' }
    case 'Enter':
      if (mod || press.altKey) return null
      return { type: 'move', by: 'line', direction: press.shiftKey ? -1 : 1, extend: false }
  }
  return null
}
