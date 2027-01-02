import { expect, it } from 'vitest'
import { midi, type NoteMarks } from '@piano/music'
import type { TimedMusic } from '@piano/music/notation'
import { markHidden } from './hidden-marks'
import {
  asDocument,
  BEAT,
  crotchets,
  music,
  note,
  onScreen,
  printed,
} from './verovio/testing/sample-score'

const inked = (pages: readonly string[], drawn: string) =>
  pages.flatMap((page) => [...asDocument(page).querySelectorAll(drawn)]).length

const onSecondBeat = (marks: NoteMarks) =>
  music(
    1,
    crotchets(1, (beat) => (beat === 1 ? marks : undefined)),
  )

it.each([
  ['g.jazz', { articulations: ['fall'] }, 'fall'],
  ['g.upright', { upright: 'upright-line' }, 'upright'],
] as const)('leaves a hidden %s off the page', async (drawn, marks, kind) => {
  expect(inked(await printed(onSecondBeat(marks)), drawn)).toBe(1)
  expect(inked(await printed(onSecondBeat({ ...marks, hidden: [kind] })), drawn)).toBe(0)
})

it('leaves every piece of a hidden line off the page, on later systems too', async () => {
  const spans = (hidden: { readonly hidden?: true }): TimedMusic['spans'] => [
    { kind: 'slur', hand: 'rh', from: 0, to: 31 * BEAT, ...hidden },
    { kind: 'hairpin', form: 'cresc', hand: 'rh', from: 0, to: 31 * BEAT, ...hidden },
  ]
  const pagesOf = (hidden: { readonly hidden?: true }) =>
    printed(music(8, crotchets(8), { spans: spans(hidden) }), { systemBreaks: [4] })
  const lines = 'g.slur path, g.hairpin polyline'
  expect(inked(await pagesOf({}), lines)).toBeGreaterThanOrEqual(4)
  expect(inked(await pagesOf({ hidden: true }), lines)).toBe(0)
})

it('leaves the signs of an answered note off a student’s page', async () => {
  const answered = onSecondBeat({ articulations: ['fall', 'fermata'], answers: ['notes'] })
  const signs = 'g.jazz, g.fermata use'
  expect(inked(await printed(answered), signs)).toBe(2)
  expect(inked(await printed({ ...answered, answersHidden: true }), signs)).toBe(0)
})

const shownIds = async (score: ReturnType<typeof music>, answers = false) => {
  const { host } = await onScreen(score)
  markHidden(host, score, { shown: false, answers })
  const marked = [...host.querySelectorAll('.mark-not-printed')]
  return (id: string) => {
    const drawn = host.querySelector(`[id="${id}"]`)
    return drawn !== null && !marked.some((each) => each.contains(drawn) || drawn.contains(each))
  }
}

it('leaves a dynamic hidden at a rest off, and a dynamic shown there on', async () => {
  const atRest = (hidden: boolean) =>
    music(1, [note(1, 1)], {
      rests: [
        {
          hand: 'rh',
          startTick: 0,
          durationTicks: BEAT,
          marks: { dynamic: 'p', ...(hidden ? { hidden: ['dynamic'] } : {}) },
        },
      ],
    })
  expect((await shownIds(atRest(false)))('k-treble-0-1-dynamic')).toBe(true)
  expect((await shownIds(atRest(true)))('k-treble-0-1-dynamic')).toBe(false)
})

it('leaves a hidden fermata off a note tied over from the line before', async () => {
  const held = (marks: NoteMarks) =>
    music(1, [note(-1, 2, { marks: { articulations: ['fermata'], ...marks } })], {
      continued: true,
    })
  const fermata = `k-treble-${-BEAT}-1-fermata`
  expect((await shownIds(held({})))(fermata)).toBe(true)
  expect((await shownIds(held({ hidden: ['fermata'] })))(fermata)).toBe(false)
})

it('leaves blanks for the notes, lyrics, slurs and dynamics marked as answers', async () => {
  const lyrics = [{ text: 'la', hyphen: false, held: 0 }]
  const score = music(
    1,
    [
      note(0, 1, { lyrics, marks: { dynamic: 'p', answers: ['notes', 'dynamic'] } }),
      note(1, 1, { lyrics, marks: { answers: ['lyrics'] } }, 1),
      note(2, 1, { lyrics }, 2),
      note(3, 1, {}, 3),
    ],
    { spans: [{ kind: 'slur', hand: 'rh', from: 0, to: 3 * BEAT, answer: true }] },
  )
  const answers = [
    'n-treble-0-1-0',
    'k-treble-0-1-dynamic',
    `v-treble-${BEAT}-1-0`,
    `k-treble-0-1-slur_${3 * BEAT}`,
  ]
  const others = [`n-treble-${BEAT}-1-0`, `v-treble-${2 * BEAT}-1-0`]
  const copy = await shownIds(score)
  const student = await shownIds(score, true)
  expect([...answers, ...others].map(copy)).toEqual([...answers, ...others].map(() => true))
  expect(answers.map(student)).toEqual(answers.map(() => false))
  expect(student(`v-treble-${2 * BEAT}-1-0`)).toBe(true)
})

it('leaves an answered chord symbol and a hidden tempo change off the page', async () => {
  const score = music(
    1,
    crotchets(1),
    {
      chords: [
        { startTick: 0, symbol: 'C', look: 'answer' },
        { startTick: 2 * BEAT, symbol: 'F' },
      ],
    },
    () => ({
      tempoChanges: [
        { tempo: 90, at: BEAT },
        { tempo: 80, at: 2 * BEAT, hidden: true },
      ],
    }),
  )
  const counts = (pages: readonly string[]) => [inked(pages, 'g.harm'), inked(pages, 'g.tempo')]
  expect(counts(await printed(score, { chordSymbols: true }))).toEqual([2, 1])
  const student = await printed({ ...score, answersHidden: true }, { chordSymbols: true })
  expect(counts(student)).toEqual([1, 1])
})

it('leaves the ledger lines and grace notes of an answer off, and a shown note’s on', async () => {
  const high = (beat: number, marks?: NoteMarks) =>
    note(beat, 1, {
      midi: midi(84),
      spelled: { letter: 'C', accidental: 0 },
      ...(marks ? { marks } : {}),
    })
  const grace = [{ midi: midi(74), spelled: { letter: 'D', accidental: 0 } }] as const
  const score = music(1, [high(0, { answers: ['notes'], grace }), high(1), note(2, 2)])
  expect(inked(await printed(score), 'g.ledgerLines path')).toBe(4)
  const student = await printed({ ...score, answersHidden: true })
  expect(inked(student, 'g.ledgerLines path')).toBe(2)
  expect(inked(student, 'g.notehead')).toBe(2)
})
