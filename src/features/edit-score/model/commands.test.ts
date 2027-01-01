import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { EDITOR_LETTERS, type KeyCombo } from '@/entities/settings'
import enEditor from '@/shared/i18n/locales/en/editor.json'
import enMusic from '@/shared/i18n/locales/en/music.json'
import ruEditor from '@/shared/i18n/locales/ru/editor.json'
import ruMusic from '@/shared/i18n/locales/ru/music.json'
import { HELP_ROWS } from './command-help'
import { capsOf, comboOf, combosOf } from './command-keys'
import {
  COMMAND_LIST,
  commandDoes,
  commandFor,
  commandState,
  scopeOf,
  type CommandId,
  type EditorKeys,
  type EditorText,
} from './commands'
import { undoSteps } from './history'
import { LEFT_OUT_FILTERS, MARK_FILTERS, SELECT_FILTERS, type EditorAction } from './state'
import { createEditorStore } from './store'
import before from './testing/key-table-before.json'

const KEY_SETS: readonly (EditorKeys & { readonly name: keyof typeof before })[] = [
  { letters: 'dorico', mac: true, name: 'dorico-mac' },
  { letters: 'dorico', mac: false, name: 'dorico-other' },
  { letters: 'piano', mac: true, name: 'piano-mac' },
  { letters: 'piano', mac: false, name: 'piano-other' },
]

const BAR = 4 * TICKS_PER_BEAT

const said = ({ code, mod, alt, shift }: KeyCombo) =>
  [mod ? 'mod' : '', alt ? 'alt' : '', shift ? 'shift' : '', code].filter(Boolean).join('+')

const wordIn = (words: object, text: EditorText): unknown => {
  const [space, path] = text.includes(':') ? text.split(':') : ['editor', text]
  const start: unknown = Object.entries(words).find(([name]) => name === space)?.[1]
  return (path ?? '').split('.').reduce<unknown>((at, part) => {
    if (typeof at !== 'object' || at === null) return undefined
    return Object.entries(at).find(([name]) => name === part)?.[1]
  }, start)
}

const en = { editor: enEditor, music: enMusic }
const ru = { editor: ruEditor, music: ruMusic }

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  hands: { rh: 'E5/2 D5/2 | C5/1', lh: 'C3/1 | -' },
}

describe('the editor’s command registry', () => {
  it('keeps every key the old shortcut table bound, with the same action and key caps', () => {
    for (const keys of KEY_SETS) {
      const now = COMMAND_LIST.flatMap((command) => {
        const combo = comboOf(command, keys)
        if (combo === null || scopeOf(command) !== 'screen') return []
        const does = commandDoes(command, 'keys')
        return [
          {
            combo: said(combo),
            caps: capsOf(combo, keys.mac),
            does: 'edit' in does ? does.edit : does.page,
          },
        ]
      })
      expect(now).toEqual(expect.arrayContaining(before[keys.name]))
    }
  })

  it('labels every command, its description and its reasons in English and Russian', () => {
    const texts = COMMAND_LIST.flatMap((command) => [
      command.label,
      ...(command.description === undefined ? [] : [command.description]),
    ])
    const missing = texts.filter(
      (text) => typeof wordIn(en, text) !== 'string' || typeof wordIn(ru, text) !== 'string',
    )
    expect(missing).toEqual([])
  })

  it('binds no key twice in one scope, on either platform and with either letter set', () => {
    for (const letters of EDITOR_LETTERS)
      for (const mac of [true, false]) {
        const bound = new Map<string, Set<string>>()
        for (const command of COMMAND_LIST)
          for (const combo of combosOf(command, { letters, mac })) {
            const key = `${scopeOf(command)} ${said(combo)}`
            bound.set(key, (bound.get(key) ?? new Set()).add(command.id))
          }
        const twice = [...bound].filter(([, ids]) => ids.size > 1).map(([key]) => key)
        expect(twice, `${letters} ${mac ? 'mac' : 'other'}`).toEqual([])
      }
  })

  it('shows keys borrowed only from registered commands', () => {
    const ids = new Set<string>(COMMAND_LIST.map((command) => command.id))
    const borrowed = COMMAND_LIST.flatMap((command) => command.keysOf ?? [])
    expect(borrowed.filter((id) => !ids.has(id))).toEqual([])
  })

  it('declares each command once', () => {
    const ids = COMMAND_LIST.map((command) => command.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('finds a command from the action it dispatches', () => {
    expect(commandFor({ type: 'tie' })).toBe('score/tie')
    expect(commandFor({ type: 'tuplet', num: 3 })).toBe('score/tuplet-3')
    expect(commandFor({ type: 'changeVoice', to: 2 })).toBe('score/voice-2')
    expect(commandFor({ type: 'paragraphStyle', style: 'title' })).toBeUndefined()
  })

  it('lists only registered commands in the shortcuts help', () => {
    const ids = new Set(COMMAND_LIST.map((command) => command.id))
    const named = HELP_ROWS.flatMap((row) =>
      'command' in row
        ? [row.command, ...(row.also ?? [])]
        : 'otherKeysOf' in row
          ? [row.otherKeysOf]
          : [...(row.commands ?? []), ...('runs' in row && row.runs ? [row.runs] : [])],
    )
    expect(named.filter((id) => !ids.has(id))).toEqual([])
  })
})

describe('the undo history', () => {
  it('labels an entry with the command that made it, and a gesture with none', () => {
    const store = createEditorStore(readDraft(MUSIC), () => undefined)
    store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    store.dispatch({ type: 'shift', semitones: 1 }, 'score/semitone-up')
    store.dispatch({ type: 'shift', semitones: 1 })
    expect(undoSteps(store.getState(), 5).map((step) => step.command)).toEqual([
      null,
      'score/semitone-up',
    ])
  })

  it('offers Undo once an edit is made, and not before', () => {
    const page = {
      recording: false,
      lasso: false,
    }
    const store = createEditorStore(readDraft(MUSIC), () => undefined)
    expect(commandState('score/undo', store.getState(), page).enabled).toBe(false)
    store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    store.dispatch({ type: 'shift', semitones: 1 }, 'score/semitone-up')
    expect(commandState('score/undo', store.getState(), page).enabled).toBe(true)
  })

  it('lights either Select or Write, never both', () => {
    const store = createEditorStore(readDraft(MUSIC), () => undefined)
    const modes = ['score/select-tool', 'score/note-input'] as const
    const page = {
      recording: false,
      lasso: false,
    }
    const lit = () => modes.filter((id) => commandState(id, store.getState(), page).checked)
    const press = (id: (typeof modes)[number]) => {
      const command = COMMAND_LIST.find((each) => each.id === id)
      const does = command && commandDoes(command, 'pointer')
      if (does && 'edit' in does) store.dispatch(does.edit)
    }
    expect(lit()).toEqual(['score/note-input'])
    press('score/select-tool')
    expect(lit()).toEqual(['score/select-tool'])
    press('score/note-input')
    expect(lit()).toEqual(['score/note-input'])
  })

  it('keeps the labels through undo and redo', () => {
    const store = createEditorStore(readDraft(MUSIC), () => undefined)
    store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    store.dispatch({ type: 'shift', semitones: 12 }, 'score/octave-up')
    store.dispatch({ type: 'undo' }, 'score/undo')
    store.dispatch({ type: 'redo' }, 'score/redo')
    expect(undoSteps(store.getState(), 5).map((step) => step.command)).toEqual(['score/octave-up'])
  })
})

describe('the selection filters', () => {
  it('declares a command for every filter the edit bar offers, leave-out filters included', () => {
    const ids = new Set(COMMAND_LIST.map((each) => each.id))
    for (const kind of LEFT_OUT_FILTERS) expect(ids).toContain(`score/leave-out-${kind}`)
    for (const kind of MARK_FILTERS) expect(ids).toContain(`score/only-${kind}`)
    for (const keep of SELECT_FILTERS) expect(ids).toContain(`score/filter-${keep}`)
  })

  it('says the clipboard is empty, not that a note is missing, when nothing is copied', () => {
    const store = createEditorStore(readDraft(MUSIC), () => undefined)
    store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
    const page = { recording: false, lasso: false }
    expect(commandState('score/clip-pasteVoice2', store.getState(), page).reason).toBe('clip.empty')
  })
})

describe('a command that can’t run is off and says why', () => {
  const at = (layer: 'rh' | 'lh' | 'chords', tick = 0): EditorAction => ({
    type: 'place',
    tick,
    layer,
  })
  const ALL: EditorAction = { type: 'selectAll' }

  it.each<[CommandId, readonly EditorAction[], EditorText | null]>([
    ['score/to-staff-above', [at('rh')], 'reason.noStaffAbove'],
    ['score/to-staff-above', [at('lh')], null],
    ['score/to-staff-below', [at('lh')], 'reason.noStaffBelow'],
    ['score/to-staff-below', [at('chords')], 'reason.staff'],
    ['score/cross-up', [at('rh')], 'reason.noStaffAbove'],
    ['score/cross-down', [at('rh')], null],
    ['score/cross-up', [at('rh'), { type: 'cross', to: 'below' }], null],
    ['score/swap-staves', [at('chords')], 'reason.noStaffNotes'],
    ['score/swap-staves', [at('rh')], null],
    ['score/octave-up', [at('chords')], 'reason.staff'],
    ['score/octave-up', [at('rh')], null],
    ['score/semitone-down', [at('lh', BAR)], 'reason.chooseNote'],
    ['score/step-up', [at('chords')], 'reason.staff'],
    ['score/step-up', [at('lh', BAR)], null],
    ['score/voice-1', [at('rh')], 'reason.inVoice'],
    ['score/voice-2', [at('rh')], null],
    ['score/voice-2', [at('lh', BAR)], 'reason.chooseNote'],
    ['score/exchange-voices-1-2', [at('rh')], null],
    ['score/exchange-voices-2-3', [at('rh')], 'reason.noVoicePair'],
    ['score/leave-out-slurs', [at('rh')], 'reason.chooseMusic'],
    ['score/leave-out-slurs', [ALL], null],
  ])('%s after %j: %s', (id, actions, reason) => {
    const store = createEditorStore(
      readDraft({ ...MUSIC, hands: { rh: 'E5/2 D5/2 | C5/4', lh: 'C3/4 | r/4' } }),
      () => undefined,
    )
    for (const action of actions) store.dispatch(action)
    const state = commandState(id, store.getState(), { recording: false, lasso: false })
    expect(state.enabled ? null : state.reason).toBe(reason)
    if (state.reason)
      expect([wordIn(en, state.reason), wordIn(ru, state.reason)]).toEqual([
        expect.any(String),
        expect.any(String),
      ])
  })
})
