import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import { NOTATION_STYLE } from '@piano/music/notation'
import { crotchets, music, note, onScreen } from './testing/sample-score'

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
