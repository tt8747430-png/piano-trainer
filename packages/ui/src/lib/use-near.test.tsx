import { useRef } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ScorePaper } from '../music/ScorePaper'
import { useNear } from './use-near'
import '@/styles/index.css'

function Line({ from }: { from: number }) {
  const place = useRef<HTMLDivElement>(null)
  const near = useNear(place, false, '100% 0px')
  return (
    <div ref={place} style={{ position: 'absolute', top: from, height: 100 }}>
      {near ? `drawn ${from}` : ''}
    </div>
  )
}

function Score() {
  const view = useRef<HTMLDivElement>(null)
  return (
    <div style={{ height: 200, overflow: 'clip' }}>
      <ScorePaper form="phone" view={view}>
        <div style={{ position: 'relative', height: 3000 }}>
          <Line from={250} />
          <Line from={2000} />
        </div>
      </ScorePaper>
    </div>
  )
}

it('draws the lines a screen ahead of a score that stands in a clipping box', async () => {
  await page.viewport(390, 844)
  const screen = await render(<Score />)
  await expect.element(screen.getByText('drawn 250')).toBeInTheDocument()
  expect(screen.getByText('drawn 2000').query()).toBeNull()
})
