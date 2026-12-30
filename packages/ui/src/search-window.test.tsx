import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { SearchWindow } from './SearchWindow'

await allLocalesReady()

const nothing = () => undefined

it('finds by name first, then by what the description says, and runs what is chosen', async () => {
  const run = vi.fn()
  const closed = vi.fn()
  await render(
    <SearchWindow
      open
      onOpenChange={closed}
      title="Search"
      placeholder="Search for a part"
      groups={[
        {
          title: 'Parts',
          items: [
            { id: 'a', label: 'Kbd', detail: 'A key on the computer keyboard.', run: nothing },
            { id: 'b', label: 'PianoKeyboard', detail: 'Play on it.', run },
            { id: 'c', label: 'Avatar', detail: 'A person.', run: nothing },
          ],
        },
      ]}
      empty={() => null}
    />,
  )
  await page.getByRole('combobox').fill('keyboard')
  const found = () =>
    page
      .getByRole('option')
      .elements()
      .map((each) => each.textContent)
  await expect.poll(() => found().length).toBe(2)
  expect(found()[0]).toContain('PianoKeyboard')
  await userEvent.keyboard('{Enter}')
  expect(run).toHaveBeenCalledOnce()
  expect(closed).toHaveBeenCalledWith(false)
})

it('says what was not found', async () => {
  await render(
    <SearchWindow
      open
      onOpenChange={nothing}
      title="Search"
      placeholder="Search for a part"
      groups={[]}
      empty={(query) => <p>{`No ${query}`}</p>}
    />,
  )
  await page.getByRole('combobox').fill('harp')
  await expect.element(page.getByText('No harp')).toBeVisible()
})

it('offers what is only for typing once something is typed, and says why an action is off', async () => {
  const run = vi.fn()
  await render(
    <SearchWindow
      open
      onOpenChange={nothing}
      title="Search"
      placeholder="Search for an action"
      groups={[
        {
          title: 'Actions',
          items: [
            { id: 'undo', label: 'Undo', run: nothing },
            { id: 'map', label: 'Map pitches', reason: 'Select a note.', onlyTyped: true, run },
          ],
        },
      ]}
      empty={() => null}
    />,
  )
  const offered = () =>
    page
      .getByRole('option')
      .elements()
      .map((each) => each.textContent)
  await expect.poll(offered).toEqual(['Undo'])
  await page.getByRole('combobox').fill('map')
  await expect.poll(offered).toEqual(['Map pitches Select a note.'])
  await userEvent.keyboard('{Enter}')
  expect(run).not.toHaveBeenCalled()
})

it('closes when the learner goes back a page', async () => {
  const closed = vi.fn()
  await render(
    <SearchWindow
      open
      onOpenChange={closed}
      title="Search"
      placeholder="Search for a part"
      groups={[]}
      empty={() => null}
    />,
  )
  window.dispatchEvent(new PopStateEvent('popstate'))
  expect(closed).toHaveBeenCalledWith(false)
})
