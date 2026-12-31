import { expect, test } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Button } from '../../Button'
import { Sheet } from '../../Sheet'
import { Toolbar } from '../../Toolbar'
import { ShortcutsProvider, useShortcuts } from '.'

function Player({ said }: { said: string[] }) {
  useShortcuts('Player', [{ label: 'Play', combo: { key: ' ' }, run: () => said.push('play') }])
  return (
    <Toolbar label="Tools">
      <Button onClick={() => said.push('first')}>First</Button>
      <Button onClick={() => said.push('second')}>Second</Button>
    </Toolbar>
  )
}

const drawn = async () => {
  const said: string[] = []
  await render(
    <ShortcutsProvider>
      <Player said={said} />
    </ShortcutsProvider>,
  )
  return said
}

test('after a click Space plays, and the clicked button is not pressed again', async () => {
  const said = await drawn()
  await userEvent.click(page.getByRole('button', { name: 'First' }))
  await userEvent.keyboard(' ')
  expect(said).toEqual(['first', 'play'])
})

test('a button reached with Tab or an arrow is pressed by Space', async () => {
  const said = await drawn()
  await userEvent.tab()
  await userEvent.keyboard(' ')
  await userEvent.click(page.getByRole('button', { name: 'First' }))
  await userEvent.keyboard('{ArrowRight} ')
  expect(said).toEqual(['first', 'first', 'second'])
})

function WithSettings({ said }: { said: string[] }) {
  useShortcuts('Player', [
    { label: 'Play', combo: { key: ' ' }, run: () => said.push('play') },
    { label: 'Leave', combo: { key: 'Escape' }, run: () => said.push('leave') },
  ])
  return (
    <Sheet laptop="side" title="Setup" button={<Button>Open</Button>}>
      <Button onClick={() => said.push('pressed')}>Louder</Button>
    </Sheet>
  )
}

test('beside an open side panel Space still plays, and Escape closes only the panel', async () => {
  await page.viewport(1440, 900)
  const said: string[] = []
  await render(
    <ShortcutsProvider>
      <WithSettings said={said} />
    </ShortcutsProvider>,
  )
  await userEvent.click(page.getByRole('button', { name: 'Open' }))
  await userEvent.click(page.getByRole('button', { name: 'Louder' }))
  await userEvent.keyboard(' ')
  expect(said).toEqual(['pressed', 'play'])
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  expect(said).toEqual(['pressed', 'play'])
})

function Score({ said }: { said: string[] }) {
  useShortcuts('Player', [
    { label: 'Next', combo: { key: 'ArrowRight' }, run: () => said.push('next') },
  ])
  return (
    <>
      <Toolbar label="Tools">
        <Button>First</Button>
        <Button>Second</Button>
      </Toolbar>
      <input type="range" aria-label="Volume" defaultValue={50} />
    </>
  )
}

test('after a click the arrows go to the page; a slider and a toolbar reached with Tab keep them', async () => {
  const said: string[] = []
  await render(
    <ShortcutsProvider>
      <Score said={said} />
    </ShortcutsProvider>,
  )
  const first = page.getByRole('button', { name: 'First' })
  await userEvent.click(first)
  await userEvent.keyboard('{ArrowRight}')
  expect(said).toEqual(['next'])
  await expect.element(first).toHaveFocus()
  await userEvent.click(page.getByRole('slider'))
  await userEvent.keyboard('{ArrowRight}')
  await userEvent.tab({ shift: true })
  await userEvent.keyboard('{ArrowRight}')
  expect(said).toEqual(['next'])
  await expect.element(page.getByRole('button', { name: 'Second' })).toHaveFocus()
})
