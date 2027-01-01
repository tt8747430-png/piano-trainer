import { useState } from 'react'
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
      onPlace={() => undefined}
      onRemove={(point) => removed.push(point)}
    />,
  )
  const second = screen.getByRole('slider').nth(1)
  await expect.element(second).toBeInTheDocument()
  await userEvent.click(second)
  await userEvent.keyboard(key)
  expect(removed).toEqual([{ bar: 2, at: 3 }])
})

function Marked({
  onPlace = () => undefined,
}: {
  onPlace?: (points: readonly SyncPoint[]) => void
}) {
  const [points, setPoints] = useState<readonly SyncPoint[]>([
    { bar: 1, at: 1 },
    { bar: 2, at: 3 },
    { bar: 3, at: 4 },
  ])
  return (
    <Waveform
      waveform={{ peaks: new Float32Array(200), peaksPerSecond: 20, seconds: 10 }}
      points={points}
      picked={null}
      time={0}
      playing={false}
      barName={(bar) => bar}
      onSeek={() => undefined}
      onPick={() => undefined}
      onPlace={(placed) => {
        setPoints(placed)
        onPlace(placed)
      }}
      onRemove={(point) => setPoints(points.filter((each) => each !== point))}
    />
  )
}

it('moves a marker as far as the finger, and gives back the ones it passed on the way', async () => {
  const placed: (readonly SyncPoint[])[] = []
  const screen = await render(<Marked onPlace={(points) => placed.push(points)} />)
  const marker = screen.getByRole('slider', { name: 'Bar 2' }).element()
  const from = marker.getBoundingClientRect().left + 34
  const point = (type: string, by: number) =>
    marker.dispatchEvent(
      new PointerEvent(type, { bubbles: true, pointerId: 1, button: 0, clientX: from + by }),
    )
  marker.setPointerCapture = () => undefined
  marker.hasPointerCapture = () => true
  point('pointerdown', 0)
  for (const by of [20, 60, 20]) point('pointermove', by)
  expect(placed.map((points) => points.map(({ bar, at }) => [bar, Number(at.toFixed(2))]))).toEqual(
    [
      [
        [1, 1],
        [2, 3.5],
        [3, 4],
      ],
      [
        [1, 1],
        [2, 4.5],
      ],
      [
        [1, 1],
        [2, 3.5],
        [3, 4],
      ],
    ],
  )
})

it('hands the focus to the next marker when one is taken away, then to the one before', async () => {
  const screen = await render(<Marked />)
  const marker = (bar: number) => screen.getByRole('slider', { name: `Bar ${bar}` })
  await expect.element(marker(2)).toBeInTheDocument()
  marker(2).element().focus()
  await userEvent.keyboard('{Delete}')
  await expect.element(marker(3)).toHaveFocus()
  await userEvent.keyboard('{Delete}')
  await expect.element(marker(1)).toHaveFocus()
})
