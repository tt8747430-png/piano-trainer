import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Archive, CheckCheck, Pencil, Trash2 } from 'lucide-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { confirm } from './ask'
import { AskHost } from './AskHost'
import { ActionMenu } from './ActionMenu'
import { ButtonPlaceContext } from './button-place'

await allLocalesReady()

function Songs() {
  const [songs, setSongs] = useState(['Minuet', 'Waltz', 'Gavotte'])
  return (
    <main>
      <h1 tabIndex={-1}>Songs</h1>
      <ButtonPlaceContext value="row">
        <ul>
          {songs.map((song) => (
            <li key={song}>
              {song}
              <ActionMenu
                label={`More for ${song}`}
                actions={[
                  { key: 'rename', label: 'Rename', icon: Pencil, onSelect: () => undefined },
                  {
                    key: 'archive',
                    label: 'Archive',
                    icon: Archive,
                    onSelect: () => setSongs((all) => all.filter((each) => each !== song)),
                  },
                ]}
              />
            </li>
          ))}
        </ul>
      </ButtonPlaceContext>
    </main>
  )
}

const more = (song: string) => page.getByRole('button', { name: `More for ${song}` })

const archive = async (song: string) => {
  const button = more(song).element()
  if (button instanceof HTMLElement) button.focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('menuitem', { name: 'Rename' })).toHaveFocus()
  await userEvent.keyboard('{ArrowDown}{Enter}')
  await expect.element(more(song)).not.toBeInTheDocument()
}

it('hands the focus to the next row, the one before, then the title', async () => {
  await render(<Songs />)
  await archive('Waltz')
  await expect.element(more('Gavotte')).toHaveFocus()
  await archive('Gavotte')
  await expect.element(more('Minuet')).toHaveFocus()
  await archive('Minuet')
  await expect.element(page.getByRole('heading', { name: 'Songs' })).toHaveFocus()
})

it('opens a row’s menu where the row is right-clicked', async () => {
  await render(<Songs />)
  const row = page.getByRole('listitem').nth(1)
  await row.click({ button: 'right', position: { x: 30, y: 8 } })
  const menu = page.getByRole('menu', { name: 'More for Waltz' })
  await expect.element(menu).toBeVisible()
  const from = () => {
    const at = menu.element().getBoundingClientRect()
    const { left, top } = row.element().getBoundingClientRect()
    return [Math.round(at.left - left), Math.round(at.top - top)]
  }
  await expect.poll(from).toEqual([30, 8])
  await userEvent.keyboard('{Escape}')
  await expect.element(menu).not.toBeInTheDocument()
  await expect.element(more('Waltz')).toHaveFocus()
})

function Recordings() {
  const [takes, setTakes] = useState(['First', 'Second'])
  const remove = async (take: string) => {
    const yes = await confirm({
      title: 'Delete it?',
      body: "It can't be brought back.",
      action: 'Delete it',
      cancel: 'Keep',
    })
    if (yes) setTakes((all) => all.filter((each) => each !== take))
  }
  return (
    <main>
      <h1 tabIndex={-1}>Recordings</h1>
      <ButtonPlaceContext value="row">
        {takes.map((take) => (
          <ActionMenu
            key={take}
            label={`More for ${take}`}
            actions={[
              { key: 'delete', label: 'Delete', icon: Archive, onSelect: () => void remove(take) },
            ]}
          />
        ))}
      </ButtonPlaceContext>
      <AskHost />
    </main>
  )
}

it('hands the focus on after a question, too', async () => {
  await render(<Recordings />)
  const first = page.getByRole('button', { name: 'Delete' }).first()
  await first.click()
  await page.getByRole('button', { name: 'Delete it' }).click()
  await expect.element(page.getByRole('alertdialog')).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Delete' })).toHaveFocus()
})

it('offers one of a group as radio items and a switch as a checkbox', async () => {
  const chosen: string[] = []
  await render(
    <ActionMenu
      label="Sort"
      button={<button>Sort</button>}
      actions={[
        { key: 'title', label: 'Title', chosen: true, onSelect: () => chosen.push('title') },
        { key: 'played', label: 'Played', chosen: false, onSelect: () => chosen.push('played') },
        {
          key: 'chords',
          label: 'Chord symbols',
          group: 'show',
          checked: true,
          onSelect: () => chosen.push('chords'),
        },
      ]}
    />,
  )
  await page.getByRole('button', { name: 'Sort' }).click()
  await expect.element(page.getByRole('menuitemradio', { name: 'Title' })).toBeChecked()
  await expect.element(page.getByRole('menuitemcheckbox', { name: 'Chord symbols' })).toBeChecked()
  await page.getByRole('menuitemradio', { name: 'Played' }).click()
  expect(chosen).toEqual(['played'])
})

it.each([
  [false, false],
  [true, false],
  [true, true],
])('keeps two switches of a group switches, on: %s and %s', async (loop, click) => {
  await render(
    <ActionMenu
      label="Practice"
      button={<button>Practice</button>}
      actions={[
        { key: 'loop', label: 'Loop', checked: loop, onSelect: () => undefined },
        { key: 'click', label: 'Metronome', checked: click, onSelect: () => undefined },
      ]}
    />,
  )
  await page.getByRole('button', { name: 'Practice' }).click()
  await expect.element(page.getByRole('menuitemcheckbox', { name: 'Loop' })).toBeVisible()
  await expect.element(page.getByRole('menuitemcheckbox', { name: 'Metronome' })).toBeVisible()
})

it('keeps the menu of a lone action whose value has to be read', async () => {
  await render(
    <ActionMenu
      label="More"
      actions={[
        { key: 'sort', label: 'Sort by', icon: Pencil, value: 'Title', onSelect: () => undefined },
      ]}
    />,
  )
  await page.getByRole('button', { name: 'More' }).click()
  await expect.element(page.getByRole('menuitem', { name: 'Sort by Title' })).toBeVisible()
})

it('keeps red for the loss itself, never for the button that opens it', async () => {
  const remove = { key: 'remove', label: 'Remove', destructive: true, onSelect: () => undefined }
  await render(
    <>
      <ActionMenu
        label="More for Ann"
        actions={[{ key: 'rename', label: 'Rename', onSelect: () => undefined }, remove]}
      />
      <ActionMenu label="More for Ben" actions={[remove]} />
    </>,
  )
  const colourOf = (name: string) =>
    getComputedStyle(page.getByRole('button', { name }).element()).color
  expect(colourOf('More for Ben')).toBe(colourOf('More for Ann'))
})

it('says why its only action is off', async () => {
  await render(
    <ActionMenu
      actions={[
        {
          key: 'select',
          label: 'Select',
          icon: Pencil,
          unavailable: 'No song found',
          onSelect: () => undefined,
        },
      ]}
    />,
  )
  await expect
    .element(page.getByRole('button', { name: 'Select' }))
    .toHaveAccessibleDescription('No song found')
})

function Notices() {
  const [read, setRead] = useState(false)
  return (
    <ActionMenu
      label="Notices"
      actions={[
        {
          key: 'read',
          label: 'Mark all as read',
          icon: CheckCheck,
          hidden: read,
          onSelect: () => setRead(true),
        },
        { key: 'delete', label: 'Delete all', icon: Trash2, onSelect: () => undefined },
      ]}
    />
  )
}

it('keeps the keyboard at the button when a choice leaves one action', async () => {
  await render(<Notices />)
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('menuitem', { name: 'Mark all as read' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('button', { name: 'Delete all' })).toHaveFocus()
})
