import { expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { SyncPoint } from '@/shared/lib/schedule'
import '@/styles/index.css'
import { Waveform } from './Waveform'

it.each(['{Delete}', '{Backspace}'])('takes the marker in focus away with %s', async (key) => {
  const removed: SyncPoint[] = []
  const screen = await render(
    <Waveform
      waveform={{ peaks: new Float32Array(200), peaksPerSecond: 20, seconds: 10 }}
      points={[
        { bar: 1, at: 1 },
        { bar: 2, at: 3 },
      ]}
      picked={2}
      time={0}
      playing={false}
      barName={(bar) => bar}
      onSeek={() => undefined}
      onPick={() => undefined}
      onMove={() => undefined}
      onRemove={(point) => removed.push(point)}
    />,
  )
  const second = screen.getByRole('slider').nth(1)
  await expect.element(second).toBeInTheDocument()
  await userEvent.click(second)
  await userEvent.keyboard(key)
  expect(removed).toEqual([{ bar: 2, at: 3 }])
})
