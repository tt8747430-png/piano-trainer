import { expect, it } from 'vitest'
import { defaultBand } from '@/entities/piece'
import { heardIn } from './band-parts'

it('turns the piano on for a style whose every part is off', () => {
  const band = defaultBand()
  const noPiano = {
    ...band,
    piano: { on: false, level: 70 },
    bass: { ...band.bass, on: true },
  }
  expect(heardIn({ hasBass: false, hasDrums: false }, noPiano)).toEqual({
    piano: { on: true, level: 70 },
  })
  expect(heardIn({ hasBass: true, hasDrums: true }, noPiano)).toEqual({})
})
