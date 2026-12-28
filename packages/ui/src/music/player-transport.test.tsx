import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { PlayerTransport } from './PlayerTransport'

it.each(['Go to start', 'Play', 'Loop the verse'])(
  'says why %s does nothing while there is nothing to play',
  async (name) => {
    const act = vi.fn()
    await render(
      <PlayerTransport
        options={null}
        playback={{
          playing: false,
          reason: 'Add a chord first',
          playLabel: 'Play',
          loop: false,
          loopLabel: 'Loop the verse',
          onStart: act,
          onPlay: act,
          onLoop: act,
        }}
      />,
    )
    const button = page.getByRole('button', { name })
    await expect.element(button).toHaveAccessibleDescription('Add a chord first')
    await expect.element(button).toHaveAttribute('title', `${name}: Add a chord first`)
    await button.click({ force: true })
    expect(act).not.toHaveBeenCalled()
  },
)
