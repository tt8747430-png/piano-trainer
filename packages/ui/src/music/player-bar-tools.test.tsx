import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Button } from '../Button'
import { PlayerBar } from './PlayerBar'
import { Music } from 'lucide-react'

const TOOLS = ['Undo', 'Redo', 'Delete', 'Copy', 'Cut', 'Paste', 'Lasso', 'Select', 'Layout']

it.each([667, 852])(
  'keeps the tools of a sideways phone clear of the buttons beside them at %i px',
  async (width) => {
    await page.viewport(width, 375)
    await render(
      <PlayerBar
        label="Minuet in G"
        form="phone"
        onLeave={() => undefined}
        before={<Button label="View" icon={Music} />}
        transport={{
          playback: {
            playing: false,
            onPlay: () => undefined,
            onStart: () => undefined,
            playLabel: 'Play',
            loop: false,
            loopLabel: 'Loop',
            onLoop: () => undefined,
          },
          options: null,
        }}
        tools={
          <div role="toolbar" aria-label="Edit" className="flex overflow-x-auto">
            {TOOLS.map((name) => (
              <Button key={name} label={name} icon={Music} />
            ))}
          </div>
        }
      >
        <Button label="Menu" icon={Music} />
      </PlayerBar>,
    )
    const box = (role: 'button' | 'toolbar', name: string) =>
      page.getByRole(role, { name, exact: true }).element().getBoundingClientRect()
    const tools = box('toolbar', 'Edit')
    expect(tools.left).toBeGreaterThanOrEqual(box('button', 'Loop').right)
    expect(tools.right).toBeLessThanOrEqual(box('button', 'Menu').left)
    expect(tools.width).toBeGreaterThan(200)
  },
)
