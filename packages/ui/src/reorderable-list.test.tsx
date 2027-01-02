import '@/styles/index.css'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Music } from 'lucide-react'
import { useState } from 'react'
import { allLocalesReady } from '@/shared/i18n'
import { ReorderableList } from './ReorderableList'
import { Toaster } from './Toaster'
import { useUntilLeft } from './use-until-left'

await allLocalesReady()

it('holds each group’s handle, name and rows in one card, and numbers only the rows without a picture', async () => {
  await render(
    <ReorderableList
      groups={[
        {
          key: 'keys',
          region: 'Keys',
          label: 'Lessons: Keys',
          title: 'Keys',
          rows: [
            { key: 'a', title: 'Middle C' },
            { key: 'b', title: 'Major', lead: <Music /> },
          ],
        },
        {
          key: 'chords',
          region: 'Chords',
          label: 'Lessons: Chords',
          title: 'Chords',
          rows: [{ key: 'c', title: 'Triads' }],
        },
      ]}
      onChange={() => undefined}
    />,
  )
  const keys = page.getByRole('region', { name: 'Keys' })
  await expect.element(keys.getByRole('heading', { name: 'Keys' })).toBeVisible()
  await expect.element(keys.getByRole('button', { name: 'Move: Keys' })).toBeVisible()
  await expect.element(keys.getByRole('listitem').first()).toHaveTextContent('1Middle C')
  await expect.element(keys.getByRole('listitem').last()).toHaveTextContent('Major')
  await expect
    .element(page.getByRole('region', { name: 'Chords' }).getByRole('listitem'))
    .toHaveTextContent('2Triads')
})

function Editable() {
  const [ids, setIds] = useState<readonly string[]>(['Scales', 'Chords', 'Triads'])
  return (
    <>
      <button type="button" onClick={() => setIds([...ids, 'Cadences'])}>
        Add
      </button>
      <ReorderableList
        groups={[{ key: 'all', label: 'Lessons', rows: ids.map((id) => ({ key: id, title: id })) }]}
        onChange={([group]) => setIds(group?.rows ?? [])}
      />
      <Toaster />
    </>
  )
}

it('puts a removed row back in its place and keeps what was added since', async () => {
  await render(<Editable />)
  await page.getByRole('button', { name: 'Remove Chords' }).click()
  await page.getByRole('button', { name: 'Add' }).click()
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect
    .poll(() =>
      page
        .getByRole('listitem')
        .elements()
        .map((row) => row.textContent),
    )
    .toEqual(['1Scales', '2Chords', '3Triads', '4Cadences'])
})

it('hands the focus to the next row when one is removed, then to the one before', async () => {
  await render(<Editable />)
  const remove = (name: string) => page.getByRole('button', { name: `Remove ${name}` })
  remove('Chords').element().focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(remove('Triads')).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(remove('Scales')).toHaveFocus()
})

function LeftWithItsDraft() {
  return (
    <ReorderableList
      groups={[{ key: 'all', label: 'Lessons', rows: [{ key: 'a', title: 'Scales' }] }]}
      onChange={() => undefined}
      undoUntil={useUntilLeft()}
    />
  )
}

it('takes the Undo of a removed row away with a list whose draft is left', async () => {
  await render(<Toaster />)
  const { unmount } = await render(<LeftWithItsDraft />)
  await page.getByRole('button', { name: 'Remove Scales' }).click()
  const undo = page.getByRole('button', { name: 'Undo' })
  await expect.element(undo).toBeVisible()
  await unmount()
  await expect.element(undo).not.toBeInTheDocument()
})

function Course() {
  const [parts, setParts] = useState<readonly { key: string; rows: readonly string[] }[]>([
    { key: 'one', rows: ['Scales'] },
    { key: 'two', rows: ['Chords', 'Triads'] },
    { key: 'three', rows: [] },
  ])
  return (
    <ReorderableList
      groups={parts.map(({ key, rows }) => ({
        key,
        region: key,
        title: key,
        label: `Lessons: ${key}`,
        rows: rows.map((id) => ({ key: id, title: id })),
      }))}
      onChange={setParts}
    />
  )
}

const settled = () => new Promise((done) => setTimeout(done, 300))

it.each([
  ['Chords', '{ArrowUp}', ['Scales', 'Chords'], 'one', 'Chords is at place 1 of 2.'],
  ['Triads', '{ArrowDown}', ['Triads'], 'three', 'Triads is at place 1 of 1.'],
])(
  'takes %s to the next part with one press of %s, and says its place there',
  async (title, key, rows, part, said) => {
    await render(<Course />)
    page
      .getByRole('button', { name: `Move: ${title}` })
      .element()
      .focus()
    await userEvent.keyboard(' ')
    await settled()
    await userEvent.keyboard(key)
    await settled()
    await expect.element(page.getByText(said)).toBeInTheDocument()
    await userEvent.keyboard(' ')
    const inPart = page.getByRole('region', { name: part }).getByRole('listitem')
    await expect
      .poll(() =>
        inPart
          .elements()
          .map((row) => row.textContent.replace(/\d/, ''))
          .sort(),
      )
      .toEqual([...rows].sort())
  },
)
