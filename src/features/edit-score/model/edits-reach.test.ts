import { describe, expect, it } from 'vitest'
import { midi, PIANO, TICKS_PER_BEAT, note, type PedalEvent } from '@piano/music'
import { readDraft, totalTicks, writeDraft, type Draft, type DraftSpan } from '@/entities/piece'
import { commandOf, type CommandId } from './commands'
import { mapScaleNotes } from './notes'
import { editOssia } from './ossia'
import { positionsReset } from './reset-positions'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT

interface Written {
  readonly rh: string
  readonly lh?: string
  readonly pedal?: readonly (readonly [number, PedalEvent['kind']])[]
  readonly spans?: readonly DraftSpan[]
}

function opened({ rh, lh = 'r/4 | r/4', pedal = [], spans = [] }: Written) {
  const draft: Draft = {
    ...readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C'],
      hands: { rh, lh },
    }),
    pedal: pedal.map(([beat, kind]) => ({ tick: beat * BEAT, kind })),
    spans: [...spans],
  }
  return createEditorStore(draft, () => undefined)
}

const at = (beat: number, key?: number): EditorAction => ({
  type: 'place',
  tick: beat * BEAT,
  layer: 'rh',
  ...(key === undefined ? {} : { key: midi(key) }),
})
const to = (beat: number): EditorAction => ({
  type: 'place',
  tick: beat * BEAT,
  layer: 'rh',
  extend: true,
})

function after(written: Written, ...actions: readonly EditorAction[]) {
  const store = opened(written)
  for (const action of actions) store.dispatch(action)
  const state = store.getState()
  const { rh, lh } = writeDraft(state.draft).hands ?? {}
  return {
    state,
    rh,
    lh,
    pedal: state.draft.pedal.map(({ tick, kind }) => [tick / BEAT, kind]),
    spans: state.draft.spans.map((span) => [span.voice ?? 1, span.from / BEAT, span.to / BEAT]),
  }
}

const TWO_VOICES = 'C5/1 D5/1 E5/2 v2:C4/1@1 v2:F4/1@2 | r/4'
const VOICE: EditorAction = { type: 'voice' }
const INSERT: EditorAction = { type: 'insert' }

describe('an edit reaches the voice in hand', () => {
  it('puts a mark on a note of the second voice', () => {
    const staccato = { kind: 'articulation', articulation: 'staccato' } as const
    const { rh, state } = after({ rh: TWO_VOICES }, at(0), VOICE, { type: 'mark', mark: staccato })
    expect(rh).toBe('C5/1 D5/1 E5/2 v2:C4/1@1[stacc] v2:F4/1@2 | r/4')
    expect(state.voice).toBe(2)
  })

  it('puts text on that voice only', () => {
    const { rh } = after({ rh: TWO_VOICES }, at(0), VOICE, { type: 'text', text: 'dolce' })
    expect(rh).toBe('C5/1 D5/1 E5/2 v2:C4/1@1[txt:dolce] v2:F4/1@2 | r/4')
  })

  it('changes the text of the beat where it stands', () => {
    const words = { rh: 'C5/1[txt:dolce] D5/1 E5/2 v2:C4/1@1 v2:F4/1@2 | r/4' }
    const { rh } = after(words, at(0), VOICE, { type: 'text', text: 'cantabile' })
    expect(rh).toBe('C5/1[txt:cantabile] D5/1 E5/2 v2:C4/1@1 v2:F4/1@2 | r/4')
  })

  it('deletes the pressed staccato, not the one of the other voice', () => {
    const dots = { rh: 'C5/1[stacc] D5/1 E5/2 v2:C4/1@1[stacc] v2:F4/1@2 | r/4' }
    const mark = { layer: 'rh', tick: 0, voice: 2, kind: 'staccato' } as const
    const { rh } = after(dots, { type: 'chooseMark', mark }, { type: 'delete' })
    expect(rh).toBe('C5/1[stacc] D5/1 E5/2 v2:C4/1@1 v2:F4/1@2 | r/4')
  })

  it('rests the bar in that voice only', () => {
    const { rh } = after({ rh: TWO_VOICES }, at(0), VOICE, { type: 'barRest' })
    expect(rh).toBe('C5/1 D5/1 E5/2 | r/4')
  })

  it('moves only that voice’s slurs when notes are inserted or deleted', () => {
    const spans: DraftSpan[] = [
      { kind: 'slur', layer: 'rh', from: 2 * BEAT, to: 3 * BEAT },
      { kind: 'slur', layer: 'rh', voice: 2, from: 2 * BEAT, to: 3 * BEAT },
    ]
    const rh = 'C5/1 D5/1 E5/1 F5/1 v2:C4/1@1 v2:D4/1@2 v2:E4/1@3 v2:F4/1@4 | r/4'
    const done = after({ rh, spans }, INSERT, at(0), { type: 'delete' })
    expect(done.spans.toSorted()).toEqual([
      [1, 1, 2],
      [2, 2, 3],
    ])
  })

  it('cuts the voice a selection was filtered to, whichever is in hand', () => {
    const { rh } = after(
      { rh: TWO_VOICES },
      at(0),
      to(1),
      { type: 'filter', keep: 'voice2' },
      { type: 'clip', edit: 'cut' },
    )
    expect(rh).toBe('C5/1 D5/1 E5/2 | r/4')
  })
})

describe('an edit reaches every voice that is chosen', () => {
  const STACCATO: EditorAction = {
    type: 'mark',
    mark: { kind: 'articulation', articulation: 'staccato' },
  }
  const DYNAMIC: EditorAction = { type: 'mark', mark: { kind: 'dynamic', dynamic: 'p' } }
  const BOTH_BAR = 'C5/2 D5/2 v2:E4/2@1 v2:F4/2@3'
  const both = { rh: `${BOTH_BAR} | r/4` }

  it.each<[string, readonly EditorAction[], string]>([
    ['a staccato', [STACCATO], 'C5/2[stacc] D5/2[stacc] v2:E4/2@1[stacc] v2:F4/2@3[stacc]'],
    ['a staccato taken off again', [STACCATO, STACCATO], 'C5/2 D5/2 v2:E4/2@1 v2:F4/2@3'],
    ['a step', [{ type: 'step', steps: 1 }], 'D5/2 E5/2 v2:F4/2@1 v2:G4/2@3'],
    ['one dynamic for the staff', [DYNAMIC], 'C5/2[p] D5/2 v2:E4/2@1 v2:F4/2@3'],
    ['a deletion', [{ type: 'delete' }], 'r/4'],
    ['a deletion undone in one step', [{ type: 'delete' }, { type: 'undo' }], BOTH_BAR],
    ['a staccato undone in one step', [STACCATO, { type: 'undo' }], BOTH_BAR],
  ])('%s', (_what, actions, bar) => {
    expect(after(both, at(0), to(3), ...actions).rh?.split(' | ')[0]).toBe(bar)
  })

  it('a copy, with the voices it had', () => {
    const copied = after(both, at(0), to(3), { type: 'clip', edit: 'copy' }, at(4), {
      type: 'clip',
      edit: 'paste',
    })
    expect(copied.rh?.split(' | ')[1]).toBe(BOTH_BAR)
  })

  it('the second voice alone when only its notes are chosen', () => {
    const held = { rh: 'C5/4 v2:E4/2@1 v2:F4/2@3 | r/4' }
    expect(after(held, at(2), to(2), STACCATO).rh).toBe('C5/4 v2:E4/2@1 v2:F4/2@3[stacc] | r/4')
  })
})

describe('an edit reaches the chosen notes of a chord', () => {
  const CHORDS = { rh: 'C5+E5/1 D5+F5/1 r/2 | r/4' }
  const TOP: EditorAction = { type: 'filter', keep: 'top' }

  it('cuts and repeats only them, and leaves the slur over the rest', () => {
    const slur: DraftSpan = { kind: 'slur', layer: 'rh', from: 0, to: BEAT }
    const cut = after({ ...CHORDS, spans: [slur] }, at(0), to(1), TOP, {
      type: 'clip',
      edit: 'cut',
    })
    expect(cut.rh).toBe('C5/1 D5/1 | r/4')
    expect(cut.spans).toEqual([[1, 0, 1]])
    expect(after(CHORDS, at(0), to(1), TOP, { type: 'repeat' }).rh).toBe(
      'C5+E5/1 D5+F5/1 E5/1 F5/1 | r/4',
    )
  })

  it('moves only them to the other staff, past a held note there', () => {
    const { rh, lh } = after({ rh: 'C5+E5/1 r/3 | r/4', lh: 'C3/2 r/2 | r/4' }, at(0, 76), {
      type: 'moveToStaff',
      by: 1,
    })
    expect(rh).toBe('C5/1 | r/4')
    expect(lh).toBe('C3/2 v2:E5/1@1 | r/4')
  })

  it('doubles one note and keeps the others', () => {
    const { rh } = after({ rh: 'C5+E5/1 r/3 | r/4' }, at(0, 76), { type: 'scale', by: 2 })
    expect(rh).toMatch(/C5\/1/)
    expect(rh).toMatch(/E5\/2/)
  })
})

describe('taking time out', () => {
  const RH = 'C5/1 D5/1 E5/1 F5/1 | G5/1 A5/1 B5/1 C6/1'
  const GLOBAL: EditorAction = { type: 'insertScope', scope: 'global' }

  it('keeps the pedal line whole when one of its ends is in the cut', () => {
    const cut = (pedal: Written['pedal']) =>
      after({ rh: RH, pedal }, INSERT, GLOBAL, at(1), { type: 'delete' }).pedal
    expect(
      cut([
        [0, 'down'],
        [1, 'up'],
        [4, 'down'],
        [5, 'up'],
      ]),
    ).toEqual([
      [0, 'down'],
      [1, 'up'],
      [3, 'down'],
      [4, 'up'],
    ])
    expect(
      cut([
        [1, 'down'],
        [3, 'up'],
      ]),
    ).toEqual([
      [1, 'down'],
      [2, 'up'],
    ])
    expect(
      cut([
        [1, 'down'],
        [1.5, 'up'],
      ]),
    ).toEqual([])
    expect(
      cut([
        [1, 'down'],
        [2, 'up'],
      ]),
    ).toEqual([])
  })

  it('holds the other staff’s note through time put in', () => {
    const key: EditorAction = { type: 'key', key: midi(67), time: 0 }
    const { lh } = after({ rh: RH, lh: 'C3/4 | G3/4' }, INSERT, GLOBAL, at(1), key)
    expect(lh).toBe('C3/5 | r/1 G3/4 | r/4')
  })

  it('shortens a note held over it on the other staff', () => {
    const { lh } = after({ rh: RH, lh: 'C3/4 | G3/4' }, INSERT, GLOBAL, at(1), { type: 'delete' })
    expect(lh).toMatch(/^C3\/3/)
  })
})

describe('dynamics on rests', () => {
  const RESTED = { rh: 'C5/1 r/1[f] D5/1 r/1 | r/4' }
  const rests = ({ state }: ReturnType<typeof after>) =>
    state.draft.rests.map(({ startTick, marks }) => [startTick / BEAT, marks.dynamic])

  it('are copied with the notes around them', () => {
    const copied = after(RESTED, at(0), to(2), { type: 'clip', edit: 'copy' }, at(4), {
      type: 'clip',
      edit: 'paste',
    })
    expect(rests(copied)).toEqual([
      [1, 'f'],
      [5, 'f'],
    ])
  })

  it('go along when the notes move on the grid', () => {
    const moved = after(RESTED, at(0), to(2), { type: 'markStep', direction: 1, ticks: BEAT })
    expect(rests(moved)).toEqual([[2, 'f']])
  })
})

it('moves one note of a chord along the grid and leaves the others', () => {
  const { state } = after({ rh: 'C5+E5/1 r/3 | r/4' }, at(0, 76), {
    type: 'markStep',
    direction: 1,
    ticks: BEAT,
  })
  expect(state.draft.hands.rh.map((n) => [n.midi, n.startTick / BEAT])).toEqual([
    [72, 0],
    [76, 1],
  ])
})

it('puts slurs and dynamics on rests back where they belong', () => {
  const offset = { slur: { x: 1, y: 2 } }
  const { draft } = opened({
    rh: 'C5/1 r/1[f] D5/2 | r/4',
    spans: [{ kind: 'slur', layer: 'rh', from: 0, to: 2 * BEAT, offset }],
  }).getState()
  const moved: Draft = {
    ...draft,
    rests: draft.rests.map((rest) => ({
      ...rest,
      marks: { ...rest.marks, offset: { dynamic: { x: 1, y: 2 } } },
    })),
  }
  const back = positionsReset(moved, { from: 0, to: 0 }, 'score')
  expect(back.spans[0]).not.toHaveProperty('offset')
  expect(back.rests[0]?.marks).toEqual({ dynamic: 'f' })
})

describe('what an edit leaves', () => {
  it('keeps the dynamic of a note tied over', () => {
    const { state } = after({ rh: 'C5/1 C5/1[f] r/2 | r/4' }, at(0), { type: 'tie' })
    expect(state.draft.rests).toMatchObject([{ startTick: BEAT, marks: { dynamic: 'f' } }])
  })

  it('writes a marked rest once, however often the song is saved', () => {
    const { state } = after(
      { rh: 'C5/1 r/1[f] E5/2 | r/4', lh: 'C3/1 v2:E3/4@1 | r/4' },
      { type: 'place', tick: 0, layer: 'lh' },
    )
    const held = {
      ...state.draft,
      hands: {
        ...state.draft.hands,
        rh: [
          ...state.draft.hands.rh,
          ...state.draft.hands.lh.slice(1).map(({ voice: _voice, ...n }) => n),
        ],
      },
    }
    const saved = readDraft(writeDraft(held))
    expect(readDraft(writeDraft(saved)).rests).toHaveLength(1)
  })

  it('keeps notes of a mapped scale on the piano', () => {
    const { draft } = opened({ rh: 'C8/1 r/3 | r/4' }).getState()
    const major = (root: 'C' | 'D') => ({ root: note(root), kind: 'major' as const })
    const { rh } = mapScaleNotes(draft, 'rh', 0, major('C'), major('D')).hands
    expect(rh.map((n) => n.midi)).toEqual([PIANO.to - 10])
  })

  it('leaves one note where two of a chord meet', () => {
    const { rh } = after({ rh: 'C5+C#5/1 r/3 | r/4' }, at(0), { type: 'removeAccidentals' })
    expect(rh).toBe('C5/1 | r/4')
  })

  it('makes the grid finer with Finer and coarser with Coarser', () => {
    const { grid } = opened({ rh: 'r/4 | r/4' }).getState()
    const run = (id: CommandId) => {
      const command = commandOf(id)
      if (!('edit' in command)) throw new Error(`${id} edits nothing`)
      const action = typeof command.edit === 'function' ? null : command.edit
      return action ? after({ rh: 'r/4 | r/4' }, action).state.grid : grid
    }
    expect(run('score/grid-finer')).toBeLessThan(grid)
    expect(run('score/grid-coarser')).toBeGreaterThan(grid)
  })

  it('sings the words of the notes an ossia takes the place of', () => {
    const { draft } = opened({ rh: 'C5/1 D5/1 r/2 | r/4' }).getState()
    const [first, second] = draft.hands.rh
    if (!first || !second) throw new Error('two notes expected')
    const sung: Draft = {
      ...draft,
      hands: {
        ...draft.hands,
        rh: [{ ...first, lyrics: [{ text: 'Ave', hyphen: false, held: 0 }] }, second],
      },
      ossia: { rh: [{ ...first, midi: midi(76), spelled: note('E') }] },
    }
    const swapped = editOssia(sung, 'rh', { from: 0, to: 0 }, 'swap')
    expect(swapped.hands.rh).toMatchObject([{ midi: 76, lyrics: [{ text: 'Ave' }] }])
  })
})

it('leaves one sign on the rest under a longer note when every note of the chord had it', () => {
  const { state } = after({ rh: 'C5/1 D5+F5/1[p] r/2 | r/4' }, at(0), { type: 'scale', by: 2 })
  expect(state.draft.rests.map((rest) => [rest.startTick / BEAT, rest.marks])).toEqual([
    [1, { dynamic: 'p' }],
  ])
})

it('keeps the chosen place inside the song when its notes move along the grid', () => {
  const { state } = after({ rh: 'C5/4 | D5/1 r/3' }, at(4), to(7), {
    type: 'markStep',
    direction: 1,
    ticks: BEAT,
  })
  expect(state.selection?.head).toEqual({ from: 7 * BEAT, to: totalTicks(state.draft) })
})
