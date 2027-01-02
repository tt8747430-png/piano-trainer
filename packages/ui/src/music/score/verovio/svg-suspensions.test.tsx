import { expect, it } from 'vitest'
import { C_MAJOR, midi, printedNote, TICKS_PER_BEAT } from '@piano/music'
import { notate, suspensionsOf, type TimedMusic, type TimedNote } from '@piano/music/notation'
import '@/styles/index.css'
import { drawScore } from './draw'
import { SVG } from './svg-namespace'

const BAR = 4 * TICKS_PER_BEAT

const bassNote = (from: number, beats: number, figures?: string): TimedNote => ({
  midi: midi(48),
  spelled: { letter: 'C', accidental: 0 },
  hand: 'lh',
  startTick: from * TICKS_PER_BEAT,
  durationTicks: beats * TICKS_PER_BEAT,
  ...(figures ? { marks: { figures } } : {}),
})

async function drawn(notes: readonly TimedNote[], held?: TimedMusic['suspensionsHeld']) {
  const host = document.createElement('div')
  document.body.append(host)
  const score = notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: [0, 1].map((bar) => ({ startTick: bar * BAR, beats: 4 })),
    notes,
    chords: [],
    ...(held ? { suspensionsHeld: held } : {}),
  })
  const layout = await drawScore(
    score,
    host,
    {
      scale: 1,
      fill: 700,
      fingers: false,
      names: false,
      spell: printedNote,
      staves: ['treble', 'bass'],
    },
    new AbortController().signal,
  )
  const xs = (d: string | null) => (d?.match(/-?\d+/g) ?? []).map(Number)
  const lines = [...host.querySelectorAll('path.suspension')].map((line) => {
    const [from = 0, y = 0, to = 0, end = 0] = xs(line.getAttribute('d'))
    return { from, to, y, end }
  })
  const texts = [...host.querySelectorAll('g.harm g.fb > text')].flatMap((text) =>
    text.textContent.trim()
      ? [
          {
            said: text.textContent.replace(/\s/g, ''),
            x: Number(text.getAttribute('x')),
            y: Number(text.getAttribute('y')),
          },
        ]
      : [],
  )
  const staff = Math.max(
    ...[...host.querySelectorAll('g.staff > path')].flatMap((line) =>
      xs(line.getAttribute('d')).filter((_, at) => at % 2 === 0),
    ),
  )
  const marks = (layout.marks ?? []).filter(({ kind }) => kind === 'figures')
  return { host, lines, texts, staff, marks }
}

it('joins a figure to its resolution on the same row, as one mark', async () => {
  const { lines, texts, marks, host } = await drawn([bassNote(0, 4, '6 4-3'), bassNote(4, 4)])
  const [six, four, three] = texts
  expect([six?.said, four?.said, three?.said]).toEqual(['6', '4', '3'])
  expect(three?.y).toBe(four?.y)
  expect(lines).toHaveLength(1)
  const [line] = lines
  expect(line?.from).toBeGreaterThan(four?.x ?? Infinity)
  expect(line?.to).toBeLessThan(three?.x ?? 0)
  expect(line?.y).toBe(line?.end)
  expect(line?.y).toBeGreaterThan(six?.y ?? Infinity)
  expect(line?.y).toBeLessThan(four?.y ?? 0)
  expect(marks).toHaveLength(1)
  expect(host.querySelector(`path.suspension`)?.namespaceURI).toBe(SVG)
})

it('leaves room for a line under a short note', async () => {
  const { lines } = await drawn([bassNote(0, 1, '#4-3'), bassNote(1, 1, '7-6'), bassNote(2, 6)])
  expect(lines).toHaveLength(2)
})

it('goes on to the end of the line of music, and from the start of the next', async () => {
  const suspended = bassNote(0, 8, '4-3 r=10')
  const first = await drawn([suspended])
  expect(first.lines.map(({ to }) => to)).toEqual([first.staff])
  const later = suspensionsOf({ notes: [{ ...suspended, startTick: -2 * BAR }], meter: '4/4' })
  const second = await drawn([bassNote(0, 8)], later)
  const [three] = second.texts
  expect(three?.said).toBe('3')
  expect(second.lines).toHaveLength(1)
  expect(second.lines[0]?.to).toBeLessThan(three?.x ?? 0)
  expect(second.marks.map(({ tick }) => tick)).toEqual([-2 * BAR])
})

it('runs the whole length of a line of music between the figure and its resolution', async () => {
  const held = suspensionsOf({
    notes: [{ ...bassNote(0, 24, '4-3 r=20'), startTick: -2 * BAR }],
    meter: '4/4',
  })
  const between = await drawn([bassNote(0, 8)], held)
  expect(between.texts).toEqual([])
  expect(between.lines).toHaveLength(1)
  const [line] = between.lines
  expect(line?.to).toBe(between.staff)
  expect(line?.from).toBeGreaterThan(0)
  expect(line?.from).toBeLessThan(between.staff / 3)
})
