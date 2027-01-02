import { expect, it } from 'vitest'
import { defaultBand } from '@/entities/piece'
import { bandOfChoice, choiceOfStyle } from './band-parts'

it('turns the piano on for a style whose every part is off', () => {
  const band = defaultBand()
  const noPiano = {
    ...band,
    piano: { on: false, level: 70 },
    bass: { ...band.bass, on: true },
  }
  const pianoOnly = choiceOfStyle({ id: 'ballad', hasBass: false, hasDrums: false }, noPiano)
  expect(bandOfChoice(pianoOnly, noPiano)).toEqual({
    style: 'ballad',
    piano: { on: true, level: 70 },
  })
  const withBand = choiceOfStyle({ id: 'bossa', hasBass: true, hasDrums: true }, noPiano)
  expect(bandOfChoice(withBand, noPiano)).toEqual({ style: 'bossa' })
})
