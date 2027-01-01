import { useState } from 'react'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementIn, SLOT_HOOK } from '@piano/ui/lib'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { barUnderPoint } from '../model/bar-under'
import { BAR_ENDS_HOOK, FIRST_BAR_HOOK, LOOP_SYSTEM_HOOK } from '../model/dom-hooks'
import { LoopHandle } from './LoopHandle'

await allLocalesReady()

const PER_LINE = 4
const BARS = Array.from({ length: 8 }, () => ({}))

function TwoLines({ onMove }: { onMove: (bar: number) => void }) {
  const [last, setLast] = useState(1)
  return (
    <div {...SLOT_HOOK.on('score-scroller')} style={{ position: 'fixed', inset: 0 }}>
      {[0, 1].map((line) => (
        <div
          key={line}
          {...LOOP_SYSTEM_HOOK.on()}
          {...FIRST_BAR_HOOK.on(line * PER_LINE)}
          {...BAR_ENDS_HOOK.on('100,200,300,400')}
          style={{ position: 'relative', width: 400, height: 100 }}
        >
          {Math.floor(last / PER_LINE) === line ? (
            <LoopHandle
              end="end"
              bar={last}
              bars={BARS}
              pickup={false}
              min={0}
              max={7}
              barAt={barUnderPoint}
              style={{ left: 50, top: 0, height: 80 }}
              onMove={(bar) => {
                onMove(bar)
                setLast(bar)
              }}
            />
          ) : null}
        </div>
      ))}
    </div>
  )
}

it('follows the pointer to another line and back again', async () => {
  const moved: number[] = []
  const { container } = await render(<TwoLines onMove={(bar) => moved.push(bar)} />)
  const handle = elementIn(container, '[role=slider]', HTMLElement)
  if (!handle) throw new Error('No loop handle')
  const send = (on: EventTarget, type: string, clientX: number, clientY: number) =>
    on.dispatchEvent(
      new PointerEvent(type, { pointerId: 1, button: 0, clientX, clientY, bubbles: true }),
    )
  send(handle, 'pointerdown', 150, 40)
  send(window, 'pointermove', 350, 140)
  await expect.poll(() => moved).toEqual([7])
  await expect.poll(() => handle.isConnected).toBe(false)
  send(window, 'pointermove', 150, 40)
  send(window, 'pointerup', 150, 40)
  await expect.poll(() => moved).toEqual([7, 1])
})
