import type { EditorLetters } from '@/entities/settings'
import type { CommandId, EditorText } from './commands'

export interface HelpCaps {
  readonly mod: string
  readonly alt: string
  readonly shift: string
  readonly mac: boolean
  readonly say: (text: EditorText) => string
}

interface Only {
  readonly letters?: EditorLetters
}

export type HelpRow =
  | (Only & {
      readonly command: CommandId
      readonly also?: readonly CommandId[]
      readonly lead?: (caps: HelpCaps, letters: EditorLetters) => readonly string[]
      readonly bound?: true
      readonly run?: false
    })
  | (Only & { readonly label: EditorText; readonly commands: readonly CommandId[] })
  | (Only & {
      readonly label: EditorText
      readonly caps: (caps: HelpCaps) => readonly string[]
      readonly runs?: CommandId
      readonly commands?: readonly CommandId[]
    })
  | (Only & {
      readonly label: EditorText
      readonly otherKeysOf: CommandId
    })

const AROUND = ['←', '→']
const UPDOWN = ['↑', '↓']

export const HELP_ROWS: readonly HelpRow[] = [
  { label: 'shortcuts.play', caps: () => ['Space'], runs: 'score/play' },
  { label: 'shortcuts.advance', caps: () => ['Space'], letters: 'dorico' },
  { command: 'score/replay' },
  { command: 'score/play-from-start', bound: true },
  { label: 'shortcuts.scrub', commands: ['score/scrub-back', 'score/scrub-on'] },
  { command: 'score/play', letters: 'dorico' },
  { label: 'shortcuts.pitch', caps: () => ['A', '–', 'G'], letters: 'dorico' },
  {
    label: 'shortcuts.pitchAbove',
    caps: ({ alt, shift }) => [alt, shift, 'A', '–', 'G'],
    letters: 'dorico',
  },
  {
    label: 'shortcuts.pitchBelow',
    caps: ({ mac, mod, alt }) => [...(mac ? ['⌃'] : [mod, alt]), 'A', '–', 'G'],
    letters: 'dorico',
  },
  {
    label: 'shortcuts.value',
    caps: () => ['1', '–', '9'],
    commands: [
      'score/value-hundredTwentyEighth',
      'score/value-sixtyFourth',
      'score/value-thirtySecond',
      'score/value-sixteenth',
      'score/value-eighth',
      'score/value-quarter',
      'score/value-half',
      'score/value-whole',
      'score/value-breve',
    ],
  },
  { command: 'score/dot' },
  { command: 'score/cycle-dots' },
  { command: 'score/rest-input' },
  { command: 'score/start-input' },
  { command: 'score/pitch-first' },
  { command: 'score/force-input' },
  { command: 'score/repeat' },
  { command: 'score/grace' },
  { command: 'score/acciaccatura' },
  {
    label: 'shortcuts.accidentals',
    commands: ['score/accidental-natural', 'score/accidental-flat', 'score/accidental-sharp'],
  },
  { command: 'score/respell', also: ['score/respell-below'] },
  { command: 'score/courtesy' },
  { command: 'score/tie' },
  { command: 'score/scissors' },
  { command: 'score/scissors-every' },
  {
    label: 'shortcuts.tuplet',
    caps: ({ shift }) => [shift, '2', '–', '8'],
    commands: [
      'score/tuplet-2',
      'score/tuplet-3',
      'score/tuplet-4',
      'score/tuplet-5',
      'score/tuplet-6',
      'score/tuplet-7',
      'score/tuplet-8',
    ],
  },
  { command: 'score/end-tuplet', bound: true },
  {
    label: 'shortcuts.articulations',
    commands: [
      'score/articulation-accent',
      'score/articulation-staccato',
      'score/articulation-marcato',
      'score/articulation-stress',
      'score/articulation-staccatissimo',
      'score/articulation-tenuto',
      'score/articulation-portato',
      'score/articulation-unstress',
    ],
  },
  { command: 'score/field-text' },
  { command: 'score/numeral' },
  { command: 'score/rename-chord' },
  { command: 'score/insert' },
  { command: 'score/chord-input' },
  { command: 'score/lock-duration' },
  { command: 'score/next-here' },
  { command: 'score/previous-here' },
  { command: 'score/lock-caret' },
  { command: 'score/insert-scope' },
  { command: 'score/field-techniques' },
  { command: 'score/field-ornaments' },
  { command: 'score/field-repeats' },
  { command: 'score/field-tuplet' },
  { command: 'score/field-clef' },
  { command: 'score/field-holds' },
  { command: 'score/field-bars' },
  { command: 'score/field-interval' },
  { command: 'score/field-moveBy' },
  { command: 'score/field-tempo' },
  { command: 'score/field-key' },
  { command: 'score/field-time' },
  { command: 'score/text-system' },
  { command: 'score/next-voice' },
  { command: 'score/new-voice', bound: true },
  { command: 'score/new-slash-voice', bound: true },
  { command: 'score/line-slur' },
  { command: 'score/stop-slur', bound: true },
  { label: 'shortcuts.hairpins', commands: ['score/line-cresc', 'score/line-dim'] },
  { command: 'score/line-messa' },
  { command: 'score/stop-hairpin', bound: true },
  { label: 'shortcuts.octaveLines', commands: ['score/line-8va', 'score/line-8vb'] },
  { command: 'score/trill' },
  { command: 'score/pedal' },
  { command: 'score/bar-after' },
  { command: 'score/bar-end' },
  { command: 'score/bar-delete' },
  { command: 'score/remove-time' },
  { command: 'score/system-break' },
  { label: 'shortcuts.repeats', commands: ['score/repeat-start', 'score/repeat-end'] },
  { command: 'score/rehearsal-mark' },
  {
    label: 'shortcuts.grid',
    caps: ({ alt }) => [alt, '[', ']'],
    commands: ['score/grid-coarser', 'score/grid-finer'],
  },
  { label: 'shortcuts.keypad', caps: ({ say }) => [say('shortcuts.keypadKeys')] },
  { label: 'shortcuts.step', caps: () => AROUND },
  { label: 'shortcuts.bar', caps: ({ mod }) => [mod, ...AROUND] },
  { command: 'score/next-system', run: false },
  { command: 'score/previous-system', run: false },
  { label: 'shortcuts.ends', caps: () => ['Home', 'End'] },
  { command: 'score/go-to', run: false },
  { label: 'shortcuts.extend', caps: ({ shift }) => [shift, ...AROUND] },
  { label: 'shortcuts.extendBar', caps: ({ shift, mod }) => [shift, mod, ...AROUND] },
  { label: 'shortcuts.extendEnds', caps: ({ shift }) => [shift, 'Home', 'End'] },
  { label: 'shortcuts.extendStaff', caps: ({ shift }) => [shift, ...UPDOWN] },
  {
    label: 'shortcuts.extendStaves',
    caps: ({ shift, mod }) => [shift, mod, ...UPDOWN],
    letters: 'dorico',
  },
  { command: 'score/select-all', run: false },
  { command: 'score/select-more', run: false },
  { command: 'score/escape', run: false },
  { command: 'score/deselect', run: false },
  { label: 'shortcuts.chordNote', caps: () => UPDOWN },
  { label: 'shortcuts.staff', caps: ({ mod }) => [mod, ...UPDOWN] },
  { label: 'shortcuts.voiceStep', caps: ({ mod, alt, shift }) => [mod, alt, shift, ...UPDOWN] },
  {
    label: 'shortcuts.keyStep',
    caps: ({ alt }) => [alt, ...UPDOWN],
    commands: ['score/step-up', 'score/step-down'],
  },
  {
    label: 'shortcuts.semitone',
    caps: ({ alt, shift }) => [alt, shift, ...UPDOWN],
    commands: ['score/semitone-up', 'score/semitone-down'],
  },
  {
    label: 'shortcuts.octave',
    caps: ({ mod, alt }) => [mod, alt, ...UPDOWN],
    commands: ['score/octave-up', 'score/octave-down'],
  },
  { command: 'score/caret-above' },
  { command: 'score/caret-below' },
  { command: 'score/cross-up' },
  { command: 'score/cross-down' },
  { label: 'shortcuts.intervalUp', caps: ({ alt }) => [alt, '2–8'] },
  { label: 'shortcuts.intervalDown', caps: ({ shift, alt }) => [shift, alt, '2–8'] },
  { label: 'shortcuts.length', caps: ({ alt, shift }) => [alt, shift, ...AROUND] },
  {
    label: 'shortcuts.lengthByValue',
    caps: ({ mod, alt, shift }) => [mod, alt, shift, ...AROUND],
  },
  { label: 'shortcuts.markStep', caps: ({ alt }) => [alt, ...AROUND] },
  { label: 'shortcuts.swap', caps: ({ mod, alt }) => [mod, alt, ...AROUND] },
  { command: 'score/flip', lead: (_, letters) => (letters === 'dorico' ? ['F', '·'] : []) },
  { command: 'score/hide' },
  { command: 'score/answer' },
  { label: 'shortcuts.moveMark', caps: ({ alt }) => [alt, ...UPDOWN] },
  { label: 'shortcuts.moveMarkFar', caps: ({ mod, alt }) => [mod, alt, ...UPDOWN] },
  { command: 'score/reset-position' },
  { label: 'shortcuts.copyTo', caps: ({ alt, say }) => [alt, say('shortcuts.click')] },
  { label: 'shortcuts.addMark', caps: ({ mod, say }) => [mod, say('shortcuts.click')] },
  { command: 'score/delete-back', run: false },
  { command: 'score/delete', run: false },
  { command: 'score/field-chord' },
  { command: 'score/field-lyrics' },
  { command: 'score/field-fingering' },
  { command: 'score/field-dynamic' },
  { command: 'score/field-figures' },
  { command: 'score/undo', run: false },
  { command: 'score/redo', run: false },
  { label: 'shortcuts.redoOther', otherKeysOf: 'score/redo' },
  {
    label: 'shortcuts.clip',
    caps: ({ mod }) => [mod, 'C', 'X', 'V'],
    commands: ['score/copy', 'score/cut', 'score/paste'],
  },
  { command: 'score/hand', letters: 'dorico' },
  { command: 'score/zoom-in', letters: 'dorico' },
  { command: 'score/zoom-out', letters: 'dorico' },
]
