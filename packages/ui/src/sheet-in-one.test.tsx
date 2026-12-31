import '@/styles/index.css'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { Listbox } from './Listbox'
import { Row } from './Row'
import { Sheet } from './Sheet'

await allLocalesReady()

let was = { width: 0, height: 0 }

beforeEach(() => {
  was = { width: window.innerWidth, height: window.innerHeight }
})

afterEach(() => page.viewport(was.width, was.height))

for (const [width, height] of [
  [402, 800],
  [1280, 800],
] as const)
  it(`opens from its row, applies and closes at ${width}`, async () => {
    await page.viewport(width, height)
    const onApply = vi.fn()
    await render(
      <Sheet
        laptop="popover"
        title="Keys"
        button={<Row as="select" title="Keys" value="3 of 15" />}
        apply={{ label: 'Apply', onApply }}
      >
        <p>The circle of fifths</p>
      </Sheet>,
    )
    await page.getByRole('button', { name: /Keys/ }).click()
    await expect.element(page.getByRole('dialog', { name: 'Keys' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Cancel' })).toBeVisible()
    await page.getByRole('button', { name: 'Apply' }).click()
    expect(onApply).toHaveBeenCalledOnce()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  })

it('opens on a double press or a key when one press selects', async () => {
  await page.viewport(1280, 800)
  await render(
    <Sheet laptop="popover" opens="double-press" title="Clef" button={<button>Clef sign</button>}>
      <p>Treble</p>
    </Sheet>,
  )
  const sign = page.getByRole('button', { name: 'Clef sign' })
  await sign.click()
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  await sign.dblClick()
  await expect.element(page.getByRole('dialog', { name: 'Clef' })).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('dialog', { name: 'Clef' })).toBeVisible()
})

it('stays open when its button is pressed twice in a row', async () => {
  await page.viewport(1280, 800)
  await render(
    <Sheet laptop="popover" title="Tempo" button={<button>80</button>}>
      <p>Allegro</p>
    </Sheet>,
  )
  const button = page.getByRole('button', { name: '80' })
  await userEvent.dblClick(button)
  await new Promise((resolve) => setTimeout(resolve, 400))
  await expect.element(page.getByRole('dialog', { name: 'Tempo' })).toBeVisible()
  await userEvent.click(button)
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
})

it('takes the focus itself when a mouse opens it, and gives it to its field from the keys', async () => {
  await page.viewport(1280, 800)
  await render(
    <Sheet laptop="popover" title="Tempo" button={<button>80</button>}>
      <input aria-label="Speed" />
    </Sheet>,
  )
  const button = page.getByRole('button', { name: '80' })
  await button.click()
  await expect.element(page.getByRole('dialog')).toHaveFocus()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  button.element().focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('textbox', { name: 'Speed' })).toHaveFocus()
})

for (const [width, height] of [
  [402, 800],
  [1280, 800],
] as const)
  it(`opens a list at the option that is chosen at ${width}`, async () => {
    await page.viewport(width, height)
    const options = Array.from({ length: 60 }, (_, n) => ({ value: n, label: `Style ${n + 1}` }))
    await render(
      <Sheet laptop="popover" title="Style" button={<button>Style 50</button>}>
        <Listbox label="Style" options={options} value={49} onChange={() => {}} />
      </Sheet>,
    )
    await page.getByRole('button', { name: 'Style 50' }).click()
    const chosen = page.getByRole('option', { name: 'Style 50' })
    await expect.element(chosen).toHaveFocus()
    await expect.element(chosen).toBeInViewport()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('option', { name: 'Style 51' })).toHaveFocus()
  })
