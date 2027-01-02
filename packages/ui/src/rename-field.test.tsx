import { useState } from 'react'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { ActionMenu, ButtonPlaceContext, RenameField, Row, Sheet } from '@piano/ui'

await allLocalesReady()

it.each([
  ['keeps a new name on Enter', 'Coda{Enter}', 'Coda'],
  ['keeps a new name when the focus leaves', 'Coda{Tab}', 'Coda'],
  ['leaves the name on Escape', 'Coda{Escape}', null],
  ['says nothing when the name is the same', 'Intro{Enter}', null],
])('%s', async (_, keys, kept) => {
  const onDone = vi.fn()
  await render(<RenameField label="Title" name="Intro" onDone={onDone} />)
  const field = page.getByRole('textbox', { name: 'Title' })
  await expect.element(field).toHaveFocus()
  await userEvent.clear(field)
  await userEvent.keyboard(keys)
  expect(onDone.mock.calls[0]).toEqual([kept])
})

function Movements() {
  const [renaming, setRenaming] = useState<string | null>(null)
  return ['First', 'Second', 'Third'].map((name) =>
    renaming === name ? (
      <Row
        key={name}
        as="static"
        title={<RenameField label="Title" name={name} onDone={() => setRenaming(null)} />}
      />
    ) : (
      <Row
        key={name}
        title={name}
        controls={
          <ActionMenu
            label={`More for ${name}`}
            actions={[
              { key: 'rename', label: 'Rename', onSelect: () => setRenaming(name) },
              { key: 'later', label: 'Later', onSelect: () => undefined },
            ]}
          />
        }
      />
    ),
  )
}

const renameSecond = async () => {
  page.getByRole('button', { name: 'More for Second' }).element().focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('menuitem', { name: 'Rename' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('textbox', { name: 'Title' })).toHaveFocus()
}

it.each(['{Enter}', '{Escape}'])('gives the focus to its row’s menu after %s', async (key) => {
  await render(<Movements />)
  await renameSecond()
  await userEvent.keyboard(key)
  await expect.element(page.getByRole('button', { name: 'More for Second' })).toHaveFocus()
})

function Players() {
  const [renaming, setRenaming] = useState(false)
  return (
    <div>
      {renaming ? (
        <RenameField label="Title" name="Melody" onDone={() => setRenaming(false)} />
      ) : (
        <span>Melody</span>
      )}
      <ButtonPlaceContext value="row">
        <ActionMenu
          label="More for Second"
          actions={[
            { key: 'rename', label: 'Rename', onSelect: () => setRenaming(true) },
            { key: 'later', label: 'Later', onSelect: () => undefined },
          ]}
        />
      </ButtonPlaceContext>
    </div>
  )
}

const settled = () => new Promise((done) => setTimeout(done, 200))

it.each([
  ['the field stands in the row’s place', <Movements />],
  ['the row’s menu stays beside the field', <Players />],
])('Escape leaves the name and not the sheet it is in, where %s', async (_, rows) => {
  const onOpenChange = vi.fn()
  await render(
    <Sheet open onOpenChange={onOpenChange} title="Players">
      {rows}
    </Sheet>,
  )
  await renameSecond()
  await userEvent.keyboard('{Escape}')
  await settled()
  await expect.element(page.getByRole('button', { name: 'More for Second' })).toHaveFocus()
  expect(onOpenChange).not.toHaveBeenCalled()
})
