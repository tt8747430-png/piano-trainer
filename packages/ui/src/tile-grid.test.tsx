import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Button } from './Button'
import { TileGrid } from './TileGrid'

it('fills a short last row as tall as its last key', async () => {
  const { container } = await render(
    <TileGrid label="Dynamics" className="grid-cols-3">
      <Button>f</Button>
      <Button>ff</Button>
      <Button>fff</Button>
      <Button>ffff</Button>
    </TileGrid>,
  )
  const last = [...container.querySelectorAll('button')].at(-1)
  if (!last) throw new Error('no last key')
  expect(getComputedStyle(last, '::after').height).toBe(`${last.getBoundingClientRect().height}px`)
})
