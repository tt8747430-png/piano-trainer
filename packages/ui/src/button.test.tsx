import { Repeat, Trash2 } from 'lucide-react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Button } from './Button'
import { FavouriteButton } from './FavouriteButton'
import { PlayButton } from './PlayButton'
import { Popover, PopoverContent, PopoverTrigger } from './primitives/popover'
import { Toolbar } from './Toolbar'
import { ButtonPlaceContext } from './button-place'

await allLocalesReady()

const nothing = () => undefined

it('names a button that shows only a sign', async () => {
  await render(<Button icon={Repeat} label="Loop" />)
  const loop = page.getByRole('button', { name: 'Loop' })
  await expect.element(loop).toHaveAttribute('title', 'Loop')
  expect(loop.element().getBoundingClientRect().width).toBe(44)
})

it.each(['alone', 'in a toolbar'])('says why it is off and stays in reach, %s', async (where) => {
  const press = vi.fn()
  const button = (
    <Button icon={Trash2} label="Delete" reason="Choose a note first" onClick={press} />
  )
  await render(where === 'alone' ? button : <Toolbar label="Tools">{button}</Toolbar>)
  const off = page.getByRole('button', { name: 'Delete' })
  await userEvent.tab()
  await expect.element(off).toHaveFocus()
  await expect.element(off).toHaveAccessibleDescription('Choose a note first')
  await expect.element(off).toHaveAttribute('title', 'Delete: Choose a note first')
  await userEvent.keyboard('{Enter}')
  expect(press).not.toHaveBeenCalled()
})

it('keeps its width and its name while it waits, and takes no second press', async () => {
  const press = vi.fn()
  const screen = await render(<Button onClick={press}>Save the song</Button>)
  const save = page.getByRole('button', { name: 'Save the song' })
  const { width } = save.element().getBoundingClientRect()
  await screen.rerender(
    <Button waiting onClick={press}>
      Save the song
    </Button>,
  )
  await expect.element(save).toHaveAttribute('aria-busy', 'true')
  expect(save.element().getBoundingClientRect().width).toBe(width)
  await userEvent.click(save, { force: true })
  expect(press).not.toHaveBeenCalled()
})

it('is a link when it goes somewhere', async () => {
  await render(<Button render={<a href="#songs" />}>Songs</Button>)
  await expect.element(page.getByRole('link', { name: 'Songs' })).toHaveAttribute('href', '#songs')
  expect(page.getByRole('button').query()).toBeNull()
})

it('does not take the shape of the bar inside a window opened from it', async () => {
  await render(
    <ButtonPlaceContext value="foot">
      <Popover defaultOpen>
        <PopoverTrigger render={<Button icon={Repeat} label="Options" />} />
        <PopoverContent>
          <Button>Apply</Button>
        </PopoverContent>
      </Popover>
    </ButtonPlaceContext>,
  )
  const height = (name: string) =>
    getComputedStyle(page.getByRole('button', { name }).element()).height
  await expect.element(page.getByRole('button', { name: 'Apply' })).toBeVisible()
  expect([height('Options'), height('Apply')]).toEqual(['56px', '44px'])
})

it.each([
  [false, 'Stop'],
  [true, 'Pause'],
])('turns Play into the word for what a press does next, resumes: %s', async (resumes, name) => {
  const screen = await render(
    <PlayButton label="Listen" playing={false} resumes={resumes} onPlay={nothing} />,
  )
  await expect.element(page.getByRole('button', { name: 'Listen' })).toBeVisible()
  await screen.rerender(<PlayButton label="Listen" playing resumes={resumes} onPlay={nothing} />)
  await expect.element(page.getByRole('button', { name })).toBeVisible()
})

it('keeps the name of what it plays when that is what you press', async () => {
  await render(<PlayButton label="C major" playing onPlay={nothing} tile="C" />)
  await expect
    .element(page.getByRole('button', { name: 'C major' }))
    .toHaveAttribute('aria-pressed', 'true')
})

it('says once whether the heart is on, by what a press on it does', async () => {
  await render(<FavouriteButton on onToggle={nothing} />)
  await expect
    .element(page.getByRole('button', { name: 'Remove from Favourites' }))
    .not.toHaveAttribute('aria-pressed')
})

it('draws a small Play that is off like any other button that is off', async () => {
  await render(
    <>
      <PlayButton label="Listen" playing={false} reason="Add a chord first" onPlay={nothing} />
      <Button tone="quiet" label="Loop" icon={Repeat} reason="Add a chord first" />
    </>,
  )
  const faceOf = (name: string) => {
    const { color, backgroundColor } = getComputedStyle(
      page.getByRole('button', { name }).element(),
    )
    return { color, backgroundColor }
  }
  expect(faceOf('Listen')).toEqual(faceOf('Loop'))
})

it('says why on both halves of a Play with a menu', async () => {
  await render(
    <PlayButton
      label="Listen"
      playing={false}
      reason="Add a chord first"
      onPlay={nothing}
      menu={{ label: 'Play as', actions: [{ key: 'slow', label: 'Slow', onSelect: nothing }] }}
    />,
  )
  for (const name of ['Listen', 'Play as'])
    await expect
      .element(page.getByRole('button', { name }))
      .toHaveAccessibleDescription('Add a chord first')
  await page.getByRole('button', { name: 'Play as' }).click({ force: true })
  await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
})

it('is off for a screen reader too when it opens a popover from a toolbar', async () => {
  await render(
    <Toolbar label="Tools">
      <Popover>
        <PopoverTrigger
          render={<Button icon={Repeat} label="Link" reason="Select the words first." />}
        />
        <PopoverContent>Address</PopoverContent>
      </Popover>
    </Toolbar>,
  )
  const link = page.getByRole('button', { name: 'Link' })
  await expect.element(link).toHaveAttribute('aria-disabled', 'true')
})
