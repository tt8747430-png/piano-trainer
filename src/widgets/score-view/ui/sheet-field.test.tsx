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

it.each([
  { docked: true, moved: 0, typed: ['C\n'] },
  { docked: false, moved: 1, typed: [] },
])('starts a new line of text on a phone’s Return: $docked', async ({ docked, moved, typed }) => {
  const onText = vi.fn<(text: string) => void>()
  const onGo = vi.fn<(direction: -1 | 1) => void>()
  await render(
    <FieldDocked value={docked}>
      <SheetField
        kind="text"
        anchor={document.body}
        label="Text"
        text="C"
        onText={onText}
        at="0"
        onGo={onGo}
        onClose={() => {}}
      />
    </FieldDocked>,
  )
  const field = page.getByRole('textbox', { name: 'Text' })
  await expect.element(field).toBeVisible()
  await userEvent.keyboard('{ArrowRight}{Enter}')
  expect(onText.mock.calls.flat()).toEqual(typed)
  expect(onGo).toHaveBeenCalledTimes(moved)
})

const widthOf = (field: HTMLInputElement | HTMLTextAreaElement, text: string) => {
  const pen = document.createElement('canvas').getContext('2d')
  if (!pen) return Infinity
  const { fontStyle, fontWeight, fontSize, fontFamily } = getComputedStyle(field)
  pen.font = [fontStyle, fontWeight, fontSize, fontFamily].join(' ')
  return pen.measureText(text).width
}

it.each([
  { kind: 'dynamic', hint: '(mf), sempre p, p<f>p, cresc., n<' },
  { kind: 'time', hint: '3/4 · 2+3/8 · [2+2+3]/8 · 4/4,0.5' },
  { kind: 'text', hint: 'Shift+Return for a new line' },
] as const)('shows the whole example of what to type: $kind', async ({ kind, hint }) => {
  await render(
    <SheetField
      kind={kind}
      anchor={document.body}
      label="Field"
      text=""
      onText={() => {}}
      at="0"
      hint={hint}
      onGo={() => {}}
      onClose={() => {}}
    />,
  )
  await document.fonts.ready
  const field = document.activeElement
  if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement)) {
    expect.fail('the field is not focused')
  }
  const { paddingLeft, paddingRight } = getComputedStyle(field)
  const room = field.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)
  expect(room).toBeGreaterThanOrEqual(widthOf(field, hint))
})
