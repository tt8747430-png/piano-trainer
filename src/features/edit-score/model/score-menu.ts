import { chordWrittenAt } from '@/entities/piece'
import type { CommandId, EditorText } from './commands'
import { notesOf } from './notes'
import type { EditorState } from './state'

export type MenuEntry =
  | { readonly command: CommandId; readonly check?: true; readonly destructive?: true }
  | { readonly sub: EditorText; readonly entries: readonly MenuEntry[] }
  | { readonly list: 'paragraphStyles' }

type MenuGroups = readonly (readonly MenuEntry[])[]

const run = (...ids: readonly CommandId[]): readonly MenuEntry[] =>
  ids.map((command) => ({ command }))

const PASTES: readonly CommandId[] = [
  'score/clip-pasteHalf',
  'score/clip-pasteDouble',
  'score/clip-pasteVoice1',
  'score/clip-pasteVoice2',
  'score/clip-pasteVoice3',
  'score/clip-pasteVoice4',
  'score/clip-pasteOssia',
  'score/clip-pasteArticulations',
  'score/clip-pasteLyrics',
]

const PASTE_SPECIAL: MenuEntry = {
  sub: 'scoreMenu.pasteSpecial',
  entries: run(...PASTES, 'score/clip-swap'),
}

const EXTRA_STAFF: MenuEntry = {
  sub: 'extraStaff.menu',
  entries: [
    ...run(
      'score/extra-staff-rh-above',
      'score/extra-staff-rh-below',
      'score/extra-staff-lh-above',
      'score/extra-staff-lh-below',
    ),
    { command: 'score/extra-staff-remove', destructive: true },
  ],
}

const NOTE_INPUT: MenuEntry = {
  sub: 'scoreMenu.noteInput',
  entries: [
    { command: 'score/lock-caret', check: true },
    ...run('score/caret-above', 'score/caret-below'),
    { command: 'score/insert-stop', check: true },
  ],
}

export const CHOSEN_MENU: MenuGroups = [
  [...run('score/cut', 'score/copy', 'score/paste'), PASTE_SPECIAL],
  [
    {
      sub: 'scoreMenu.notes',
      entries: [
        ...run(
          'score/semitone-up',
          'score/semitone-down',
          'score/octave-up',
          'score/octave-down',
          'score/tie',
          'score/flag-mute',
          'score/into-key',
          'score/cross-up',
          'score/cross-down',
          'score/flag-cue',
          'score/flag-laissezVibrer',
        ),
        {
          sub: 'scoreMenu.accidentals',
          entries: run(
            'score/respell',
            'score/simplify-accidentals',
            'score/courtesy',
            'score/courtesy-square',
            'score/flag-uncautioned',
            'score/accidental-doubleSharp',
            'score/accidental-doubleFlat',
            'score/remove-accidentals',
          ),
        },
        {
          sub: 'noteheads.label',
          entries: run(
            'score/notehead-normal',
            'score/notehead-cross',
            'score/notehead-slash',
            'score/notehead-diamond',
            'score/notehead-triangle',
            'score/notehead-square',
            'score/notehead-bracketed',
            'score/notehead-square-bracketed',
          ),
        },
        {
          sub: 'scoreMenu.stemsBeams',
          entries: run(
            'score/stem-up',
            'score/stem-down',
            'score/beam-join',
            'score/beam-break',
            'score/beam-start',
            'score/beam-secondary',
            'score/flag-featherAccel',
            'score/flag-featherRit',
            'score/flag-beamCentred',
            'score/flag-beamletLeft',
            'score/flag-beamletRight',
            'score/beam-auto',
          ),
        },
        NOTE_INPUT,
      ],
    },
    {
      sub: 'scoreMenu.rhythm',
      entries: [
        ...run(
          'score/halve',
          'score/double',
          'score/regroup',
          'score/requantize',
          'score/flag-forced',
          'score/extend-to-next',
          'score/shorten-to-next',
          'score/scissors-every',
          'score/rhythm-slash',
        ),
        { command: 'score/remove-time', destructive: true },
        {
          sub: 'scoreMenu.transformations',
          entries: run(
            'score/step-up',
            'score/step-down',
            'score/invert',
            'score/retrograde',
            'score/rotate-left',
            'score/rotate-right',
            'score/transform-scale',
            'score/map-pitches',
            'score/explode',
            'score/implode',
          ),
        },
      ],
    },
    {
      sub: 'scoreMenu.voices',
      entries: [
        ...run(
          'score/next-voice',
          'score/exchange-voices-1-2',
          'score/exchange-voices-1-3',
          'score/exchange-voices-1-4',
          'score/exchange-voices-2-3',
          'score/exchange-voices-2-4',
          'score/exchange-voices-3-4',
          'score/voice-1',
          'score/voice-2',
          'score/voice-3',
          'score/voice-4',
          'score/swap-staves',
          'score/to-staff-above',
          'score/to-staff-below',
        ),
        {
          sub: 'divisi.menu',
          entries: run('score/divisi-2', 'score/divisi-3', 'score/divisi-4', 'score/unison'),
        },
      ],
    },
    {
      sub: 'scoreMenu.words',
      entries: [
        {
          sub: 'scoreMenu.chordSymbols',
          entries: run(
            'score/field-chord',
            'score/rename-chord',
            'score/chord-brackets',
            'score/hide-chord',
            'score/answer-chord',
            'score/numeral',
            'score/nashville',
            'score/realize',
            'score/name-chords',
            'score/name-chords-every-bar',
          ),
        },
        {
          sub: 'scoreMenu.text',
          entries: [
            ...run('score/field-lyrics', 'score/field-text', 'score/text-box', 'score/text-system'),
            { list: 'paragraphStyles' },
            ...run(
              'score/bold',
              'score/italic',
              'score/underline',
              'score/strikethrough',
              'score/text-erase',
              'score/text-below',
              'score/field-figures',
            ),
          ],
        },
        {
          sub: 'scoreMenu.dynamics',
          entries: run('score/intensity-up', 'score/intensity-down', 'score/align-dynamics'),
        },
      ],
    },
    {
      sub: 'scoreMenu.appearance',
      entries: [
        ...run('score/flip', 'score/hide', 'score/answer'),
        {
          sub: 'scoreMenu.position',
          entries: run('score/nudge-up', 'score/nudge-down', 'score/reset-position'),
        },
        {
          sub: 'bars.menu',
          entries: run(
            'score/system-break',
            'score/frame-break',
            'score/one-system',
            'score/system-up',
            'score/system-down',
            'score/bars-picture',
          ),
        },
        EXTRA_STAFF,
      ],
    },
  ],
  [...run('score/properties'), { command: 'score/delete', destructive: true }],
]

export const PLACE_MENU: MenuGroups = [
  [...run('score/paste'), PASTE_SPECIAL],
  [
    ...run('score/field-chord', 'score/field-lyrics'),
    { sub: 'lyrics.verses', entries: run('score/verse-down', 'score/verse-up', 'score/chorus') },
    ...run('score/field-dynamic', 'score/field-text', 'score/rehearsal-mark'),
  ],
  [
    {
      sub: 'bars.menu',
      entries: [
        ...run(
          'score/bar-after',
          'score/bar-end',
          'score/repeat-start',
          'score/repeat-end',
          'score/system-break',
          'score/frame-break',
          'score/one-system',
          'score/system-up',
          'score/system-down',
          'score/bars-picture',
        ),
        EXTRA_STAFF,
      ],
    },
    NOTE_INPUT,
  ],
]

export const menuCommands = (groups: MenuGroups): readonly CommandId[] => {
  const of = (entry: MenuEntry): readonly CommandId[] =>
    'command' in entry ? [entry.command] : 'sub' in entry ? entry.entries.flatMap(of) : []
  return groups.flat().flatMap(of)
}

export const choosesThing = (state: EditorState): boolean =>
  state.selection !== null ||
  state.chordNote !== null ||
  state.mark !== null ||
  (state.layer === 'chords'
    ? chordWrittenAt(state.draft, state.caret) !== undefined
    : notesOf(state.draft, state.layer).some((note) => note.startTick === state.caret))
