import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { midi } from '@piano/music'
import { KeyDiagram } from './KeyDiagram'

it('marks every key of a voicing wider than two octaves', async () => {
  const keys = [48, 60, 64, 67, 71, 74, 78].map(midi)
  const { container } = await render(<KeyDiagram keys={keys} />)
  expect(container.querySelectorAll('circle')).toHaveLength(keys.length)
})
