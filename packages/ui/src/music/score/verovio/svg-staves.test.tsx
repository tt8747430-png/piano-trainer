import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { NOTATION_STYLE } from '@piano/music/notation'
import { asDocument, crotchets, music, note, onScreen, printed } from './testing/sample-score'

it('draws a fall as large as the staff it stands on, under a smaller staff too', async () => {
  const low = note(0, 4, {
    midi: midi(48),
    hand: 'lh',
    spelled: { letter: 'C', accidental: 0 },
    marks: { articulations: ['fall'] },
  })
  const fallWith = async (style: typeof NOTATION_STYLE) => {
    const { host } = await onScreen(music(1, [...crotchets(1), low]), { style })
    return host.querySelector('#k-bass-0-1-fall path')?.getAttribute('stroke-width')
  }
  const full = await fallWith(NOTATION_STYLE)
  expect(await fallWith({ ...NOTATION_STYLE, staffScales: { treble: 60 } })).toBe(full)
})

it('keeps the clef of a hand that rests for a whole line, beside an extra staff', async () => {
  const extra = { hand: 'rh', side: 'above', bars: [{ first: 1, last: 1 }] } as const
  const score = music(3, crotchets(3), { staves: [{ clef: 'treble', extra }] })
  const [page = ''] = await printed(score, { systemBreaks: [1, 2] })
  const systems = [...asDocument(page).querySelectorAll('g.system')]
  expect(systems.map((system) => system.querySelectorAll('g.staff').length)).toEqual([2, 3, 2])
  expect(systems.map((system) => system.querySelectorAll('g.clef use').length)).toEqual([2, 3, 2])
  expect(asDocument(page).querySelectorAll('[visibility="hidden"] use')).toHaveLength(0)
})
