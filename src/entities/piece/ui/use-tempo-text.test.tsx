import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { useTempoText } from './use-tempo-text'

await allLocalesReady()

const Tempo = ({ piece }: { piece: Parameters<typeof useTempoText>[0] }) => useTempoText(piece)

it.each([
  ['2/2', undefined, '80 BPM'],
  ['2/2', '2', '= 40'],
  ['6/8', undefined, '= 80'],
] as const)(
  'says the tempo in the note the score prints: %s, %s',
  async (meter, tempoUnit, said) => {
    const { container } = await render(<Tempo piece={{ meter, tempo: 80, tempoUnit }} />)
    expect(container.textContent?.replaceAll('\u00a0', ' ')).toContain(said)
  },
)
