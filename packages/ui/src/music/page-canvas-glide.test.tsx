import '@/styles/index.css'
import { afterEach, expect, it } from 'vitest'
import { cdp } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { elementIn, SLOT_HOOK } from '@piano/ui/lib'
import { PageCanvas } from './PageCanvas'

const motion = (value: 'no-preference' | 'reduce') =>
  cdp().send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value }],
  })

afterEach(() => motion('reduce'))

const frame = () => new Promise((done) => requestAnimationFrame(done))

const touch = (target: Element, type: string, clientY: number) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerId: 1,
      pointerType: 'touch',
      isPrimary: true,
      clientX: 100,
      clientY,
      bubbles: true,
      cancelable: true,
    }),
  )

async function drawn() {
  const { container } = await render(
    <div style={{ width: 300, height: 300 }}>
      <PageCanvas column={300}>
        <div {...SLOT_HOOK.on('sheet-page')} style={{ width: 300, height: 6000 }} />
      </PageCanvas>
    </div>,
  )
  const canvas = elementIn(container, SLOT_HOOK.is('page-canvas'), HTMLElement)
  const sheet = elementIn(container, SLOT_HOOK.is('sheet-page'), HTMLElement)
  if (!sheet || !canvas) throw new Error('The page was not drawn')
  canvas.setPointerCapture = () => undefined
  return { sheet, top: () => sheet.getBoundingClientRect().top }
}

async function flick(sheet: Element, rest: number) {
  touch(sheet, 'pointerdown', 250)
  for (let y = 240; y >= 150; y -= 15) {
    touch(sheet, 'pointermove', y)
    await frame()
  }
  if (rest > 0) await new Promise((done) => setTimeout(done, rest))
  touch(sheet, 'pointerup', 150)
}

it('glides on after a flick, and stops under the next finger', async () => {
  await motion('no-preference')
  const { sheet, top } = await drawn()
  await flick(sheet, 0)
  const released = top()
  await expect.poll(() => released - top()).toBeGreaterThan(40)
  touch(sheet, 'pointerdown', 150)
  const held = top()
  await new Promise((done) => setTimeout(done, 120))
  expect(top()).toBeCloseTo(held)
  touch(sheet, 'pointerup', 150)
})

it('stays where it was put when the finger rested first', async () => {
  await motion('no-preference')
  const { sheet, top } = await drawn()
  const began = top()
  await flick(sheet, 200)
  const put = top()
  expect(began - put).toBeGreaterThan(40)
  await new Promise((done) => setTimeout(done, 150))
  expect(top()).toBeCloseTo(put)
})

it('does not glide for someone who asked for less motion', async () => {
  const { sheet, top } = await drawn()
  await flick(sheet, 0)
  const put = top()
  await new Promise((done) => setTimeout(done, 150))
  expect(top()).toBeCloseTo(put)
})
