import { expect, it } from 'vitest'
import { TICKS_PER_BEAT, type NoteVoice } from '@piano/music'
import { readDraft, writeDraft, type Draft, type NoteLayer } from '@/entities/piece'
import { canPasteLyrics, clipEdited } from './clip-edits'
import { setVerseText, verseText } from './lyrics'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT

interface Slur {
  readonly staff: 0 | 1
  readonly from: number
  readonly to: number
  readonly voice?: 2
}

const score = (
  staves: readonly string[],
  verses: readonly string[],
  slurs: readonly Slur[] = [],
) => {
  const draft: Draft = {
    ...readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C C'],
      staves: staves.map((notes) => ({ notes })),
      leadSheet: true,
    }),
    spans: slurs.map(({ staff, from, to, voice }) => ({
      kind: 'slur' as const,
      layer: `staff${staff}` as const,
      from: from * BEAT,
      to: to * BEAT,
      ...(voice ? { voice } : {}),
    })),
  }
  return verses.reduce(
    (sung, text, verse) => setVerseText(sung, verse, text, { layer: 'staff0' }),
    draft,
  )
}

interface Place {
  readonly layer: NoteLayer
  readonly voice?: NoteVoice
  readonly staffHead?: NoteLayer
}

const pasted = (
  draft: Draft,
  to: Place,
  { from = { layer: 'staff0' }, bars = 2 }: { from?: Place; bars?: number } = {},
) => {
  const start = createEditorStore(draft, () => undefined).getState()
  const chosen = ({ layer, voice = 1, staffHead }: Place) => {
    const span = { from: 0, to: bars * 4 * BEAT }
    return {
      layer,
      voice,
      selection: { anchor: span, head: span, ...(staffHead && { staffHead }) },
    }
  }
  const copied = clipEdited({ ...start, ...chosen(from) }, 'copy')
  return clipEdited({ ...copied, ...chosen(to) }, 'pasteLyrics').draft
}

const FOUR = 'C5/1 D5/1 E5/1 F5/1 | G5/4'
const EVEN = 'C4/1 C4/1 C4/1 C4/1 | C4/4'

it.each<[string, readonly [string, string], string, readonly Slur[], string]>([
  ['one syllable to a note', [FOUR, EVEN], 'A- ma- zing grace how', [], 'A- ma- zing grace how'],
  [
    'each next note in another rhythm',
    [FOUR, 'C4/2 C4/2 | C4/2 C4/1 C4/1'],
    'A- ma- zing grace how',
    [],
    'A- ma- zing grace how',
  ],
  ['a held syllable held as in the copy', [FOUR, EVEN], 'Glo-__ ri- a', [], 'Glo-__ ri- a'],
  [
    'a held syllable on one note where the other voice has one',
    [FOUR, 'C4/3 C4/1 | C4/4'],
    'Glo-__ ri- a',
    [],
    'Glo- ri- a',
  ],
  [
    'nothing under a slur after its first note',
    ['C5/2 D5/2 | E5/4', EVEN],
    'A- men now',
    [{ staff: 1, from: 0, to: 1 }],
    'A-_ men now',
  ],
  [
    'nothing between two joined slurs',
    ['C5/2 D5/2 | E5/4', EVEN],
    'A- men now',
    [
      { staff: 1, from: 0, to: 1 },
      { staff: 1, from: 1, to: 2 },
    ],
    'A-__ men now',
  ],
  ['a note without a word without one', [FOUR, EVEN], 'A- men ~ now', [], 'A- men ~ now'],
  ['only the words that have a note', [FOUR, 'C4/4 | C4/4'], 'A- ma- zing', [], 'A- ma-'],
])('pastes %s', (_what, staves, words, slurs, expected) => {
  const next = pasted(score(staves, [words], slurs), { layer: 'staff1' })
  expect(verseText(next, 0, { layer: 'staff1' })).toBe(expected)
  expect(next.staves[1]?.notes.map((n) => n.midi)).toEqual(
    score(staves, []).staves[1]?.notes.map((n) => n.midi),
  )
})

it('pastes all verses together, each held where it is held', () => {
  const next = pasted(score([FOUR, EVEN], ['A- ma- zing grace how', 'Lord_ hear us now']), {
    layer: 'staff1',
  })
  expect([0, 1].map((verse) => verseText(next, verse, { layer: 'staff1' }))).toEqual([
    'A- ma- zing grace how',
    'Lord_ hear us now',
  ])
})

const SHARED = 'C5/4 v2:E4/2@1 v2:F4/2@3 | D5/4 v2:G4/4@5'

it('pastes into the voice of the caret and leaves the other voice its own', () => {
  const draft = score([FOUR, SHARED], ['A- ma- zing'])
  const lower = pasted(draft, { layer: 'staff1', voice: 2 })
  const words = (next: Draft, voice: NoteVoice) =>
    next.staves[1]?.notes.filter((n) => (n.voice ?? 1) === voice).map((n) => n.lyrics?.[0]?.text)
  expect([words(lower, 1), words(lower, 2)]).toEqual([
    [undefined, undefined],
    ['A', 'ma', 'zing'],
  ])
  const upper = pasted(draft, { layer: 'staff1' })
  expect([words(upper, 1), words(upper, 2)]).toEqual([
    ['A', 'ma'],
    [undefined, undefined, undefined],
  ])
  const back = pasted(lower, { layer: 'staff0' }, { from: { layer: 'staff1', voice: 2 } })
  expect(verseText(back, 0, { layer: 'staff0' })).toBe('A- ma- zing')
  expect(readDraft(writeDraft(lower)).staves).toEqual(lower.staves)
})

it('pastes one line onto every chosen staff', () => {
  const next = pasted(score([FOUR, EVEN, EVEN], ['A- ma- zing']), {
    layer: 'staff1',
    staffHead: 'staff2',
  })
  expect((['staff1', 'staff2'] as const).map((layer) => verseText(next, 0, { layer }))).toEqual([
    'A- ma- zing',
    'A- ma- zing',
  ])
})

it('is offered only when the copied notes have lyrics', () => {
  const offered = (verses: readonly string[]) => {
    const start = createEditorStore(score([FOUR, EVEN], verses), () => undefined).getState()
    return canPasteLyrics(clipEdited({ ...start, layer: 'staff0', caret: 0 }, 'copy'))
  }
  expect([offered(['A- men']), offered([])]).toEqual([true, false])
})
