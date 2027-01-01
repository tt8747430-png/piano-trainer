import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { midi, type KeyRange, type Midi } from '@piano/music'
import '@/styles/index.css'
import { MIDI_HOOK } from '../../lib/dom-hooks'
import { elementIn } from '../../lib/elements'
import { ReportErrorContext } from '../../lib/report-error'
import type { KeyMarks } from './key-look'
import { PianoKeyboard } from './PianoKeyboard'

await allLocalesReady()

const LOW: KeyRange = { from: midi(36), to: midi(48) }
const HIGH: KeyRange = { from: midi(84), to: midi(96) }
const KINDS = ['2d', '3d'] as const
type Kind = (typeof KINDS)[number]

const pressed = vi.fn<(key: Midi) => void>()
const released = vi.fn<(key: Midi) => void>()
const reported = vi.fn()

beforeEach(() => {
  vi.spyOn(Element.prototype, 'setPointerCapture').mockImplementation(() => undefined)
})
afterEach(() => {
  vi.restoreAllMocks()
  for (const each of [pressed, released, reported]) each.mockReset()
})

const piano = (kind: Kind, fits: KeyRange, marks?: KeyMarks) => (
  <ReportErrorContext value={reported}>
    <div style={{ width: 'min(700px, 100vw)' }}>
      <PianoKeyboard
        view={
          kind === '2d'
            ? { kind, shows: undefined, leastKeyPx: 26 }
            : { kind, angle: 'seat', music: undefined, onFlat: () => undefined }
        }
        fits={fits}
        namedKeys="c"
        hands={marks !== undefined}
        marks={marks}
        height={200}
        onKeyPress={pressed}
        onKeyRelease={released}
      />
    </div>
  </ReportErrorContext>
)

const focusedKey = () => Number(MIDI_HOOK.read(document.activeElement))

const drawn = (kind: Kind) =>
  kind === '2d'
    ? Promise.resolve()
    : expect
        .poll(() => {
          touch(0.5, 'pointerdown', 99)
          touch(0.5, 'pointerup', 99)
          return pressed.mock.calls.length
        })
        .toBeGreaterThan(0)
        .then(() => {
          pressed.mockClear()
          released.mockClear()
        })

function touch(across: number, type: string, pointerId: number) {
  const canvas = elementIn(document, 'canvas', HTMLCanvasElement)
  const surface = canvas ?? elementIn(document, '[data-slot=keys-scroller]', HTMLElement)
  const box = surface?.getBoundingClientRect()
  if (!surface || !box) throw new Error('No keys are drawn')
  const at = { clientX: box.left + across * box.width, clientY: box.bottom - 24 }
  const under = canvas ?? document.elementFromPoint(at.clientX, at.clientY)
  under?.dispatchEvent(
    new PointerEvent(type, { bubbles: true, pointerId, pointerType: 'touch', button: 0, ...at }),
  )
}

describe.each(KINDS)('the %s piano', (kind) => {
  it('takes the focus on a key it shows after its range has changed', async () => {
    const screen = await render(piano(kind, LOW))
    await screen.rerender(piano(kind, HIGH))
    await userEvent.keyboard('{Tab}')
    expect(focusedKey()).toBe(HIGH.from)
  })

  it('moves along its keys by arrows, and leaves arrows held with a modifier to the browser', async () => {
    await render(piano(kind, LOW))
    await userEvent.keyboard('{Tab}{ArrowRight}')
    expect(focusedKey()).toBe(37)
    const kept = ['altKey', 'ctrlKey', 'metaKey'].map((held) =>
      document.activeElement?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowLeft',
          bubbles: true,
          cancelable: true,
          [held]: true,
        }),
      ),
    )
    expect(kept).toEqual([true, true, true])
    expect(focusedKey()).toBe(37)
  })

  it('holds a key for each finger until that finger is lifted', async () => {
    await render(piano(kind, LOW))
    await drawn(kind)
    touch(0.2, 'pointerdown', 1)
    touch(0.8, 'pointerdown', 2)
    const [low, high] = pressed.mock.calls.map(([key]) => key)
    expect(low).toBeLessThan(high ?? 0)
    touch(0.2, 'pointerup', 1)
    expect(released.mock.calls).toEqual([[low]])
    touch(0.8, 'pointerup', 2)
    expect(released.mock.calls).toEqual([[low], [high]])
  })

  it('lets every held key go when it leaves the screen or the window loses the focus', async () => {
    const screen = await render(piano(kind, LOW))
    await drawn(kind)
    touch(0.2, 'pointerdown', 1)
    window.dispatchEvent(new Event('blur'))
    expect(released).toHaveBeenCalledTimes(1)
    touch(0.2, 'pointerdown', 2)
    touch(0.8, 'pointerdown', 3)
    await screen.unmount()
    expect(released).toHaveBeenCalledTimes(3)
  })
})

describe('the 3D piano', () => {
  it('keeps the focused key in the picture', async () => {
    await render(piano('3d', LOW))
    await userEvent.keyboard('{Tab}{End}')
    await expect
      .poll(() => elementIn(document, '[data-glyph=C8]', HTMLElement)?.style.visibility)
      .toBe('visible')
  })

  it('stays, without its hands, when they cannot be loaded', async () => {
    const offline = new Error('No connection')
    vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockRejectedValue(offline)
    const marks: KeyMarks = new Map([[midi(40), { tone: 'rh', finger: { hand: 'rh', number: 1 } }]])
    await render(piano('3d', LOW, marks))
    await expect.poll(() => reported.mock.calls.length).toBe(1)
    expect(reported.mock.calls[0]?.[0]).toBe(offline)
    await drawn('3d')
    expect(page.getByRole('button', { name: 'Show the 2D piano' }).query()).toBeNull()
  })
})

function isDrawn(canvas: HTMLCanvasElement): boolean {
  const copy = document.createElement('canvas')
  copy.width = canvas.width
  copy.height = canvas.height
  const ink = copy.getContext('2d')
  if (!ink) return false
  ink.drawImage(canvas, 0, 0)
  const middle = ink.getImageData(Math.floor(copy.width / 2), Math.floor(copy.height / 2), 1, 1)
  return middle.data[3] === 255
}

it('is drawn in the same frame in which it takes a new size', async () => {
  await render(piano('3d', LOW))
  await expect
    .poll(() => elementIn(document, 'canvas', HTMLCanvasElement)?.width)
    .toBeGreaterThan(300)
  const canvas = elementIn(document, 'canvas', HTMLCanvasElement)
  const frame = canvas?.parentElement
  if (!canvas || !frame) throw new Error('no piano')
  await new Promise((done) => setTimeout(done, 300))
  const was = canvas.width
  const drawn = await new Promise<boolean>((resolve) => {
    const observer = new ResizeObserver(() => {
      if (canvas.width === was) return
      observer.disconnect()
      resolve(isDrawn(canvas))
    })
    observer.observe(frame)
    frame.style.width = '320px'
  })
  expect(drawn).toBe(true)
})

it('puts the next Tab on the key that was touched on the 3D piano', async () => {
  await render(piano('3d', LOW))
  await drawn('3d')
  touch(0.5, 'pointerdown', 1)
  touch(0.5, 'pointerup', 1)
  const [key] = pressed.mock.calls[0] ?? []
  await userEvent.keyboard('{Tab}')
  expect(key).not.toBe(LOW.from)
  expect(focusedKey()).toBe(key)
})

it('does not draw the 3D piano again when nothing on it has changed', async () => {
  const screen = await render(piano('3d', LOW))
  await drawn('3d')
  await new Promise((done) => setTimeout(done, 1200))
  const frames = vi.spyOn(window, 'requestAnimationFrame')
  await screen.rerender(piano('3d', LOW))
  expect(frames).not.toHaveBeenCalled()
  await screen.rerender(piano('3d', HIGH))
  expect(frames).toHaveBeenCalled()
})
