import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { Button } from './Button'
import { PanelMemoryContext, type PanelMemory } from './panel-memory'
import { Ribbon } from './Ribbon'
import '@/styles/index.css'

await allLocalesReady()

const nothing = () => undefined
const LISTS = ['Steps', 'Bulleted list', 'Subheading']

function drawn(width: number, onSelect = vi.fn<(name: string) => void>()) {
  return render(
    <div style={{ width }}>
      <Ribbon
        label="Lesson"
        value="insert"
        onChange={() => undefined}
        tabs={[
          {
            key: 'insert',
            label: 'Insert',
            groups: [
              {
                label: 'Paragraph',
                actions: LISTS.map((label) => ({
                  key: label,
                  label,
                  onSelect: () => onSelect(label),
                })),
              },
            ],
          },
        ]}
      />
    </div>,
  )
}

it('shows every tool of a group while there is room', async () => {
  await drawn(800)
  for (const name of LISTS)
    await expect.element(page.getByRole('button', { name })).toBeInTheDocument()
})

it('folds a group into a menu when the line is too long', async () => {
  const onSelect = vi.fn<(name: string) => void>()
  await drawn(200, onSelect)
  await expect.element(page.getByRole('button', { name: 'Steps' })).not.toBeInTheDocument()
  await page.getByRole('button', { name: 'Paragraph' }).click()
  await page.getByRole('menuitem', { name: 'Steps' }).click()
  expect(onSelect).toHaveBeenCalledWith('Steps')
})

it('says a tool is on or off only when it can be, and leaves out a hidden one', async () => {
  await render(
    <Ribbon
      label="Lesson"
      value="home"
      onChange={() => undefined}
      tabs={[
        {
          key: 'home',
          label: 'Home',
          groups: [
            {
              label: 'Bars',
              actions: [
                { key: 'copy', label: 'Copy', onSelect: nothing },
                { key: 'loop', label: 'Loop', checked: false, onSelect: nothing },
                { key: 'paste', label: 'Paste', hidden: true, onSelect: nothing },
              ],
            },
          ],
        },
      ]}
    />,
  )
  await expect
    .element(page.getByRole('button', { name: 'Copy' }))
    .not.toHaveAttribute('aria-pressed')
  await expect
    .element(page.getByRole('button', { name: 'Loop' }))
    .toHaveAttribute('aria-pressed', 'false')
  await expect.element(page.getByRole('button', { name: 'Paste' })).not.toBeInTheDocument()
})

it('keeps an action that can’t be used now off, on the line and in the folded menu', async () => {
  const drawnIn = (width: number) => (
    <div style={{ width }}>
      <Ribbon
        label="Lesson"
        value="home"
        onChange={nothing}
        tabs={[
          {
            key: 'home',
            label: 'Home',
            groups: [
              {
                label: 'Arrange',
                actions: [
                  { key: 'up', label: 'Move up', disabled: true, onSelect: nothing },
                  { key: 'down', label: 'Move down', onSelect: nothing },
                ],
              },
            ],
          },
        ]}
      />
    </div>
  )
  const screen = await render(drawnIn(600))
  await expect.element(page.getByRole('button', { name: 'Move up' })).toBeDisabled()
  await screen.rerender(drawnIn(150))
  await page.getByRole('button', { name: 'Arrange' }).click()
  await expect
    .element(page.getByRole('menuitem', { name: 'Move up' }))
    .toHaveAttribute('aria-disabled', 'true')
})

it('says why a whole group is off, on its buttons and on the menu it folds into', async () => {
  const reason = 'Choose a block in the text first.'
  const act = (label: string) => ({ key: label, label, onSelect: () => undefined })
  const show = (width: number) => (
    <div style={{ width }}>
      <Ribbon
        label="Tools"
        value="home"
        onChange={() => undefined}
        tabs={[
          {
            key: 'home',
            label: 'Home',
            groups: [{ label: 'Arrange', reason, actions: [act('Move up'), act('Move down')] }],
          },
        ]}
      />
    </div>
  )
  const { rerender } = await render(show(600))
  const up = page.getByRole('button', { name: 'Move up' })
  await expect.element(up).toBeDisabled()
  await expect.element(up).toHaveAccessibleDescription(reason)
  await rerender(show(120))
  const menu = page.getByRole('button', { name: 'Arrange' })
  await expect.element(menu).toBeDisabled()
  await expect.element(menu).toHaveAccessibleDescription(reason)
})

function Pinnable() {
  const [hidden, setHidden] = useState<readonly string[]>([])
  const memory: PanelMemory = {
    hidden,
    hide: (panels, off) => setHidden(off ? panels : []),
    sizeOf: () => undefined,
    remember: nothing,
    windowOf: () => undefined,
    place: nothing,
  }
  return (
    <PanelMemoryContext value={memory}>
      <Ribbon
        label="Lesson"
        value="home"
        onChange={nothing}
        tabs={[
          {
            key: 'home',
            label: 'Home',
            groups: [{ label: 'Font', children: <Button>Bold</Button> }],
          },
        ]}
      />
      <p>The lesson</p>
    </PanelMemoryContext>
  )
}

it('keeps only its tabs when unpinned, and drops the tools over the page', async () => {
  await render(<Pinnable />)
  const text = page.getByText('The lesson')
  const tool = page.getByRole('button', { name: 'Bold' })
  const tab = page.getByRole('tab', { name: 'Home' })
  await page.getByRole('button', { name: 'Show only the tabs' }).click()
  await expect.element(tool).not.toBeInTheDocument()
  const top = text.element().getBoundingClientRect().top

  await tab.click()
  await expect.element(tool).toBeVisible()
  expect(text.element().getBoundingClientRect().top).toBe(top)
  await tool.click()
  await expect.element(tool).toBeVisible()
  await tab.click()
  await expect.element(tool).not.toBeInTheDocument()

  await tab.click()
  await userEvent.keyboard('{Escape}')
  await expect.element(tool).not.toBeInTheDocument()

  await tab.click()
  await page.getByRole('button', { name: 'Keep the tools shown' }).click()
  await expect.element(tool).toBeVisible()
  expect(text.element().getBoundingClientRect().top).toBeGreaterThan(top)
})

it('says why a tool is off where it stands, as the folded menu does', async () => {
  await render(
    <Ribbon
      label="Lesson"
      value="insert"
      onChange={nothing}
      tabs={[
        {
          key: 'insert',
          label: 'Insert',
          groups: [
            {
              label: 'Paragraph',
              actions: [
                {
                  key: 'steps',
                  label: 'Steps',
                  unavailable: 'Select a block first',
                  onSelect: nothing,
                },
              ],
            },
          ],
        },
      ]}
    />,
  )
  await expect
    .element(page.getByRole('button', { name: 'Steps' }))
    .toHaveAccessibleDescription('Select a block first')
})

it('hands the focus back to its tab when Escape closes the dropped tools', async () => {
  await render(<Pinnable />)
  const tool = page.getByRole('button', { name: 'Bold' })
  const tab = page.getByRole('tab', { name: 'Home' })
  await page.getByRole('button', { name: 'Show only the tabs' }).click()
  await tab.click()
  await expect.element(tool).toBeVisible()
  tool.element().focus()
  await userEvent.keyboard('{Escape}')
  await expect.element(tool).not.toBeInTheDocument()
  await expect.element(tab).toHaveFocus()
})
