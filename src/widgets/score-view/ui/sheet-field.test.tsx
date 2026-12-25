import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { FieldDocked } from './field-docked'
import { SheetField } from './SheetField'

await allLocalesReady()

const entered = async (kind: 'chord' | 'lyrics' | 'fingering' | 'key', docked: boolean) => {
  const onGo = vi.fn<(direction: -1 | 1) => void>()
  const onClose = vi.fn<() => void>()
  await render(
    <FieldDocked value={docked}>
      <SheetField
        kind={kind}
        anchor={document.body}
        label="Field"
        text="C"
        onText={() => {}}
        at="0"
        onGo={onGo}
        onClose={onClose}
      />
    </FieldDocked>,
  )
  await expect.element(page.getByLabelText('Field').last()).toBeVisible()
  await userEvent.keyboard('{Enter}')
  return { moved: onGo.mock.calls.length, closed: onClose.mock.calls.length }
}

it.each(['chord', 'lyrics', 'fingering'] as const)('ends %s on Enter at the note', async (kind) => {
  expect(await entered(kind, false)).toEqual({ moved: 0, closed: 1 })
})

it('goes on to the next note from the bar over a phone’s keyboard', async () => {
  expect(await entered('chord', true)).toEqual({ moved: 1, closed: 0 })
})

it('gives a field of one thing its Enter', async () => {
  expect(await entered('key', false)).toEqual({ moved: 1, closed: 0 })
})
