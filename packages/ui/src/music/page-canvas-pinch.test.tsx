import '@/styles/index.css'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { elementIn, SLOT_HOOK, followDrag } from '@piano/ui/lib'
import { PageCanvas } from './PageCanvas'

const touch = (target: Element, type: string, pointerId: number, clientX: number) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerId,
      pointerType: 'touch',
      isPrimary: pointerId === 1,
      clientX,
      clientY: 60,
      bubbles: true,
      cancelable: true,
    }),
  )

it('zooms with two fingers though the first landed on something that drags', async () => {
  const drop = vi.fn()
  const { container } = await render(
    <div style={{ width: 300, height: 300 }}>
      <PageCanvas column={300}>
        <div {...SLOT_HOOK.on('sheet-page')} style={{ width: 300, height: 900 }}>
          <button
            type="button"
            style={{ width: 200, height: 200 }}
            onPointerDown={(event) => {
              event.stopPropagation()
              followDrag(event, () => undefined, drop)
            }}
          >
            Staccato
          </button>
        </div>
      </PageCanvas>
    </div>,
  )
  const sheet = elementIn(container, SLOT_HOOK.is('sheet-page'), HTMLElement)
  const sign = elementIn(container, 'button', HTMLButtonElement)
  if (!sheet || !sign) throw new Error('The page was not drawn')
  const was = sheet.getBoundingClientRect().width
  touch(sign, 'pointerdown', 1, 80)
  touch(sign, 'pointerdown', 2, 120)
  touch(sign, 'pointermove', 1, 60)
  touch(sign, 'pointermove', 2, 140)
  touch(sign, 'pointerup', 1, 60)
  touch(sign, 'pointerup', 2, 140)
  await expect.poll(() => sheet.getBoundingClientRect().width / was).toBeCloseTo(2, 1)
  expect(drop).not.toHaveBeenCalled()
})

it('does not zoom when a held finger slides after its menu pressed the sign beneath', async () => {
  const { container } = await render(
    <div style={{ width: 300, height: 300 }}>
      <PageCanvas column={300}>
        <div {...SLOT_HOOK.on('sheet-page')} style={{ width: 300, height: 900 }}>
          <button type="button" style={{ width: 200, height: 200 }}>
            Staccato
          </button>
        </div>
      </PageCanvas>
    </div>,
  )
  const sheet = elementIn(container, SLOT_HOOK.is('sheet-page'), HTMLElement)
  const sign = elementIn(container, 'button', HTMLButtonElement)
  if (!sheet || !sign) throw new Error('The page was not drawn')
  const was = sheet.getBoundingClientRect().width
  const slide = () => {
    for (const x of [84, 90, 100, 110]) touch(sign, 'pointermove', 1, x)
  }
  touch(sign, 'pointerdown', 1, 80)
  sign.dispatchEvent(
    new PointerEvent('pointerdown', {
      pointerId: 7,
      pointerType: 'mouse',
      isPrimary: true,
      buttons: 1,
      clientX: 80,
      clientY: 60,
      bubbles: true,
    }),
  )
  slide()
  touch(sign, 'pointerup', 1, 110)
  touch(sign, 'pointerdown', 1, 80)
  slide()
  touch(sign, 'pointerup', 1, 110)
  await new Promise(requestAnimationFrame)
  expect(sheet.getBoundingClientRect().width).toBeCloseTo(was, 0)
})
