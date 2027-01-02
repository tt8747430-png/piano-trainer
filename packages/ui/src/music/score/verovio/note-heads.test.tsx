import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { NOTATION_STYLE } from '@piano/music/notation'
import { chosenParts } from './svg-chosen'
import { numbers } from './svg-glyphs'
import { BEAT, crotchets, leftHand, music, note, onScreen } from './testing/sample-score'

const E_MAJOR = { tonic: { letter: 'E', accidental: 0 }, minor: false } as const

it('shapes the heads by the first key again once the music is back in it', async () => {
  const score = music(3, crotchets(3), {}, (bar) => (bar === 1 ? { key: E_MAJOR } : {}))
  const { host } = await onScreen(score, { fill: 900 })
  const shapeIn = (bar: number) => {
    const first = host.querySelector(`#m-${bar} g.note .note-shape`)
    return first?.getAttribute('d')?.replace(/-?[\d.]+/g, '')
  }
  expect(shapeIn(2)).toBe(shapeIn(0))
  expect(shapeIn(1)).not.toBe(shapeIn(0))
})

it('draws a note’s name as large as its head on a small staff', async () => {
  const circleAt = async (percent: number) => {
    const { host } = await onScreen(music(1, crotchets(1)), {
      fill: 400,
      names: true,
      style: { ...NOTATION_STYLE, staffScales: { treble: percent } },
    })
    const head = host.querySelector('g.note .notehead use')
    const circle = host.querySelector('g.note circle')
    const [x = 0] = numbers(head?.getAttribute('transform') ?? null)
    return { r: Number(circle?.getAttribute('r')), off: Number(circle?.getAttribute('cx')) - x }
  }
  const [full, half] = [await circleAt(100), await circleAt(50)]
  expect(half.r / full.r).toBeCloseTo(0.5)
  expect(half.off / full.off).toBeCloseTo(0.5)
})

it('chooses the ledger lines of a note written on the other staff', async () => {
  const score = music(1, [
    note(0, 2, { midi: midi(36), cross: 'below' }),
    note(2, 2),
    ...leftHand(1),
  ])
  const { host } = await onScreen(score, { fill: 500 })
  const parts = chosenParts(host, { staves: ['treble'], from: 0, to: BEAT }, null)
  expect(parts.filter((part) => part.closest('g.ledgerLines')).length).toBeGreaterThan(0)
})

it('keeps the dynamics of a staff in place beside an ossia under it', async () => {
  const low = { midi: midi(48), hand: 'lh', spelled: { letter: 'C', accidental: 0 } } as const
  const written = [
    note(0, 4, { marks: { dynamic: 'f' } }),
    note(4, 4, { marks: { dynamic: 'p' } }),
    note(0, 4, low),
    note(4, 4, low),
  ]
  const ossia = [note(4, 2, { ...low, marks: { dynamic: 'mf' } }), note(6, 2, low)]
  const { host } = await onScreen(music(2, written, { ossia }), { fill: 600 })
  const staff = host.querySelector('g.staff > path')
  const own = [...host.querySelectorAll('g.dynam')].filter((mark) => !mark.id.startsWith('o-'))
  expect(staff).not.toBeNull()
  expect(own).toHaveLength(2)
  for (const mark of own) {
    const [, moved = 0] = numbers(mark.getAttribute('transform'))
    expect(Math.abs(moved)).toBeLessThan(400)
  }
})
