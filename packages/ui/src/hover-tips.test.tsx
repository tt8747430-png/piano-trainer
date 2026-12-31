import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Choice } from './Choice'
import { HoverTips } from './HoverTips'
import { Picker } from './Picker'
import { Stepper } from './Stepper'
import { POINTER_HOOK } from './lib/dom-hooks'
import { ScoreView } from './music/ScoreView'
import { runScore } from './music/run-score'

const open = () =>
  render(
    <>
      <HoverTips />
      <button type="button" aria-label="Reorder" className="pointer-events-none size-11" />
    </>,
  )

const over = (buttons: number) =>
  page
    .getByRole('button', { name: 'Reorder' })
    .element()
    .dispatchEvent(
      new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse', buttons }),
    )

const rests = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

it('names a button soon after the pointer rests on it', async () => {
  await open()
  over(0)
  await rests(250)
  expect(page.getByRole('tooltip').query()?.textContent).toBe('Reorder')
})

it('stays away while something is dragged', async () => {
  await open()
  over(1)
  await rests(700)
  expect(page.getByRole('tooltip').query()).toBeNull()
})

it('stays away from a button whose own popover is open', async () => {
  await open()
  page.getByRole('button', { name: 'Reorder' }).element().setAttribute('data-popup-open', '')
  over(0)
  await rests(700)
  expect(page.getByRole('tooltip').query()).toBeNull()
})

it('stays away when the button already shows every word of it', async () => {
  await render(
    <>
      <HoverTips />
      <button type="button" title="Key: C">
        <span>Key</span>
        <span>C</span>
        <span className="sr-only">Key: C</span>
      </button>
      <button type="button" title="Tempo: 72">
        <span>72</span>
        <span className="sr-only">Tempo: 72</span>
      </button>
    </>,
  )
  const [key, tempo] = page.getByRole('button').elements()
  const rest = (button: Element | undefined) =>
    button?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
  rest(key)
  await rests(600)
  expect(page.getByRole('tooltip').query()).toBeNull()
  rest(tempo)
  await rests(600)
  expect(page.getByRole('tooltip').query()?.textContent).toBe('Tempo: 72')
})

it('forgets a reason once the button no longer has one', async () => {
  const button = (reason?: string) => (
    <>
      <HoverTips />
      <button type="button" title={reason}>
        Paste
      </button>
    </>
  )
  const screen = await render(button('Copy something first'))
  const paste = page.getByRole('button', { name: 'Paste' }).element()
  const pointer = (type: string) =>
    paste.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: 'mouse' }))
  pointer('pointerover')
  await rests(600)
  expect(page.getByRole('tooltip').query()?.textContent).toBe('Copy something first')
  await screen.rerender(button())
  pointer('pointerout')
  pointer('pointerover')
  await rests(600)
  expect(page.getByRole('tooltip').query()).toBeNull()
})

it('draws the hint of a control that is no button', async () => {
  await render(
    <>
      <HoverTips />
      <span role="radio" aria-checked="false" aria-label="Half" title="Half note" tabIndex={0}>
        2
      </span>
      <div role="separator" aria-label="Panel width" title="Drag to resize" className="h-11" />
      <iframe title="The video" />
    </>,
  )
  const rest = async (on: Element | null) => {
    on?.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
    await rests(600)
    return page.getByRole('tooltip').query()?.textContent
  }
  expect(await rest(page.getByRole('radio').element())).toBe('Half note')
  expect(await rest(page.getByRole('separator').element())).toBe('Drag to resize')
  expect(await rest(document.querySelector('iframe'))).not.toBe('The video')
})

it('keeps a control’s description while it has the focus', async () => {
  await render(
    <>
      <HoverTips />
      <button type="button" aria-label="Loop" title="Repeat the chosen bars">
        L
      </button>
      <button type="button">Next</button>
    </>,
  )
  const loop = page.getByRole('button', { name: 'Loop' })
  await userEvent.keyboard('{Tab}')
  await expect.element(loop).toHaveFocus()
  await rests(500)
  await expect.element(loop).toHaveAccessibleDescription('Repeat the chosen bars')
  await userEvent.keyboard('{Shift}')
  await expect.element(loop).toHaveAccessibleDescription('Repeat the chosen bars')
  await userEvent.keyboard('{Tab}')
  await expect.element(loop).toHaveAttribute('title', 'Repeat the chosen bars')
  await expect.element(loop).not.toHaveAttribute('aria-describedby')
})

it('stays away when the focus comes back to a button after a tap', async () => {
  await open()
  const root = document.documentElement
  const reorder = page.getByRole('button', { name: 'Reorder' })
  const focusComesBack = async () => {
    reorder.element().blur()
    reorder.element().focus({ focusVisible: true })
    await rests(250)
    return page.getByRole('tooltip').query()?.textContent
  }
  root.toggleAttribute(POINTER_HOOK.attribute, true)
  const afterTap = await focusComesBack()
  root.toggleAttribute(POINTER_HOOK.attribute, false)
  expect([afterTap, await focusComesBack()]).toEqual([undefined, 'Reorder'])
})

it('goes when its button goes', async () => {
  const screen = await open()
  over(0)
  await rests(250)
  await screen.rerender(<HoverTips />)
  await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument()
})

it('leaves a stepper’s keys without a hint', async () => {
  await render(
    <>
      <HoverTips />
      <Stepper label="Bars" values={[1, 2, 4]} value={2} onChange={() => {}} />
    </>,
  )
  const more = page.getByRole('button').last().element()
  more.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
  await rests(600)
  expect(page.getByRole('tooltip').query()).toBeNull()
})

it('says why an option or a picker is off when a finger taps it', async () => {
  await render(
    <>
      <HoverTips />
      <Choice
        label="Keyboard"
        value="2d"
        options={[
          { value: '2d', label: '2D' },
          { value: '3d', label: '3D', reason: 'This device can’t draw it' },
        ]}
        onChange={() => undefined}
      />
      <Picker
        label="Position"
        value="root"
        reason="The style chooses it"
        options={[{ value: 'root', label: 'Root' }]}
        onChange={() => undefined}
      />
    </>,
  )
  const tap = (control: Element) =>
    control.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', bubbles: true }))
  tap(page.getByRole('radio', { name: '3D' }).element())
  await expect.element(page.getByRole('tooltip')).toHaveTextContent('This device can’t draw it')
  tap(page.getByRole('button', { name: /Position/ }).element())
  await expect.element(page.getByRole('tooltip')).toHaveTextContent('The style chooses it')
})

it('follows the button’s name while it is open or about to open', async () => {
  const button = (title: string) => (
    <>
      <HoverTips />
      <button type="button" aria-label={title} title={title} className="size-11" />
    </>
  )
  const view = await render(button('Play'))
  page
    .getByRole('button')
    .element()
    .dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' }))
  await view.rerender(button('Pause'))
  await expect.poll(() => page.getByRole('tooltip').query()?.textContent).toBe('Pause')
  await view.rerender(button('Play'))
  await expect.poll(() => page.getByRole('tooltip').query()?.textContent).toBe('Play')
})

it('shows nothing over a score, where it would cover the notes', async () => {
  await render(
    <>
      <HoverTips />
      <ScoreView score={runScore([[{ step: 0, accidental: 0 }]])} draw="now">
        {() => <button type="button" aria-label="Reorder" className="absolute inset-0" />}
      </ScoreView>
    </>,
  )
  await expect.element(page.getByRole('button', { name: 'Reorder' })).toBeInTheDocument()
  over(0)
  await rests(700)
  expect(page.getByRole('tooltip').query()).toBeNull()
})

it('names an icon while a finger holds it, and does not press it', async () => {
  const onClick = vi.fn()
  await render(
    <>
      <HoverTips />
      <button type="button" aria-label="Loop" title="Loop" className="size-11" onClick={onClick}>
        𝅘𝅥𝅮<span className="sr-only">Loop the bars</span>
      </button>
    </>,
  )
  const loop = page.getByRole('button', { name: 'Loop' }).element()
  const touch = (type: string, clientX = 20) =>
    loop.dispatchEvent(
      new PointerEvent(type, { bubbles: true, pointerType: 'touch', clientX, clientY: 20 }),
    )
  const lift = () => {
    touch('pointerup')
    loop.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
  }
  touch('pointerdown')
  await rests(600)
  expect(page.getByRole('tooltip').query()?.textContent).toBe('Loop')
  lift()
  expect(onClick).not.toHaveBeenCalled()
  await expect.element(page.getByRole('tooltip')).not.toBeInTheDocument()
  touch('pointerdown')
  touch('pointermove', 60)
  await rests(600)
  expect(page.getByRole('tooltip').query()).toBeNull()
  touch('pointerdown')
  lift()
  expect(onClick).toHaveBeenCalledOnce()
})
