import { useState } from 'react'
import { afterEach, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { NumberInput, Slider } from '@piano/ui'

await allLocalesReady()

afterEach(() => i18n.changeLanguage('en'))

const box = () => page.getByRole('textbox')

const RANGE = { min: 0, max: 100 }

it.each([
  { typed: '7.5', lang: 'en', step: 0.1, start: 1, kept: 7.5, shown: '7.5' },
  { typed: '7,5', lang: 'en', step: 0.1, start: 1, kept: 7.5, shown: '7.5' },
  { typed: '7.5', lang: 'ru', step: 0.1, start: 1, kept: 7.5, shown: '7,5' },
  { typed: '7,5', lang: 'ru', step: 0.1, start: 1, kept: 7.5, shown: '7,5' },
  { typed: '73', lang: 'en', step: 5, start: 50, kept: 75, shown: '75' },
  { typed: '73', lang: 'en', step: 5, start: 75, kept: undefined, shown: '75' },
  { typed: '900', lang: 'en', step: 5, start: 50, kept: 100, shown: '100' },
  { typed: '', lang: 'en', step: 5, start: 50, kept: undefined, shown: '50' },
  { typed: ',', lang: 'en', step: 5, start: 50, kept: undefined, shown: '50' },
  { typed: ',', lang: 'ru', step: 5, start: 50, kept: undefined, shown: '50' },
])('$typed in $lang by $step from $start keeps $kept', async (sample) => {
  await i18n.changeLanguage(sample.lang)
  const onChange = vi.fn<(value: number) => void>()
  function Size() {
    const [size, setSize] = useState(sample.start)
    return (
      <NumberInput
        label="Size"
        {...RANGE}
        step={sample.step}
        value={size}
        onChange={(next) => {
          onChange(next)
          setSize(next)
        }}
      />
    )
  }
  await render(<Size />)
  await box().click()
  await userEvent.keyboard('{ControlOrMeta>}a{/ControlOrMeta}{Backspace}')
  if (sample.typed) await userEvent.keyboard(sample.typed)
  await userEvent.keyboard('{Enter}')
  await expect.element(box()).toHaveValue(sample.shown)
  expect(onChange.mock.calls).toEqual(sample.kept === undefined ? [] : [[sample.kept]])
})

it('puts the number back when only a minus was typed', async () => {
  const onChange = vi.fn<(value: number) => void>()
  await render(<NumberInput label="Shift" value={4} min={-10} max={10} onChange={onChange} />)
  await box().fill('-')
  await userEvent.keyboard('{Enter}')
  await expect.element(box()).toHaveValue('4')
  expect(onChange).not.toHaveBeenCalled()
})

it.each([
  ['1,5', 'en', '1.5'],
  ['1.5', 'en', '1.5'],
  ['1.5', 'ru', '1,5'],
])('reads %s pasted in %s as one and a half', async (pasted, lang, shown) => {
  await i18n.changeLanguage(lang)
  const onChange = vi.fn<(value: number) => void>()
  await render(
    <NumberInput label="Gap" value={4} min={0} max={50} step={0.5} onChange={onChange} />,
  )
  await box().click()
  await userEvent.keyboard('{ControlOrMeta>}a{/ControlOrMeta}')
  const clipboardData = new DataTransfer()
  clipboardData.setData('text/plain', pasted)
  box()
    .element()
    .dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true }))
  await expect.element(box()).toHaveValue(shown)
  await userEvent.keyboard('{Enter}')
  expect(onChange.mock.calls).toEqual([[1.5]])
})

it('a slider with a unit is typed or dragged, and each is one change', async () => {
  const onCommit = vi.fn<(value: number) => void>()
  function Staff() {
    const [size, setSize] = useState(50)
    return (
      <Slider
        label="Staff"
        unit="mm"
        {...RANGE}
        step={5}
        value={size}
        onCommit={(next) => {
          onCommit(next)
          setSize(next)
        }}
      />
    )
  }
  await render(<Staff />)
  await page.getByRole('textbox', { name: 'Staff, mm' }).fill('20')
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('slider')).toHaveValue('20')
  page.getByRole('slider').element().focus()
  await userEvent.keyboard('{ArrowRight}')
  await expect.element(box()).toHaveValue('25')
  expect(onCommit.mock.calls).toEqual([[20], [25]])
})
