import { Mic } from 'lucide-react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Button } from './Button'

const WHITE = 'rgb(255, 255, 255)'
const FOREGROUND = 'rgb(9, 9, 9)'

it('draws a bare button in the ink of the block it stands in, and as usual on a card inside it', async () => {
  await render(
    <div
      data-block-style=""
      style={{ '--block-text': WHITE, '--block-surface': '#000', '--foreground': FOREGROUND }}
    >
      <Button tone="ghost" icon={Mic} label="On the block" onClick={() => undefined} />
      <div className="card">
        <Button tone="ghost" icon={Mic} label="On a card" onClick={() => undefined} />
      </div>
    </div>,
  )
  const ink = (name: string) => getComputedStyle(page.getByRole('button', { name }).element()).color
  expect(ink('On the block')).toBe(WHITE)
  expect(ink('On a card')).toBe(FOREGROUND)
})
