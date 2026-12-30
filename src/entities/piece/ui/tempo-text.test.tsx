import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { TempoText } from './TempoText'

await allLocalesReady()

it.each([
  ['2/2', undefined, '80 BPM'],
  ['2/2', '2', '= 40'],
  ['6/8', undefined, '= 80'],
] as const)(
  'says the tempo in the note the score prints: %s, %s',
  async (meter, tempoUnit, said) => {
    const { container } = await render(<TempoText piece={{ meter, tempo: 80, tempoUnit }} />)
    expect(container.textContent?.replaceAll('\u00a0', ' ')).toContain(said)
  },
)
