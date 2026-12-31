import { Suspense, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { C_MAJOR, note, OPEN_KEY, signatureKey, type Key } from '@piano/music'
import '@/styles/index.css'
import { MusicPicker } from './MusicPicker'
import type { WrittenTime } from './time-value'

await allLocalesReady()

afterEach(() => i18n.changeLanguage('en'))

const button = (name: string) => page.getByRole('button', { name, exact: true })

describe('a note', () => {
  it('moves round the ring with the arrows and chooses only on Enter', async () => {
    const onChange = vi.fn()
    await render(
      <MusicPicker
        picks="note"
        look="open"
        label="Root"
        spellings="usual"
        value={note('C')}
        onChange={onChange}
      />,
    )
    await userEvent.keyboard('{Tab}')
    await expect.element(button('C')).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    await expect.element(button('D♭')).toHaveFocus()
    await userEvent.keyboard('{Home}{ArrowLeft}')
    await expect.element(button('B')).toHaveFocus()
    expect(onChange).not.toHaveBeenCalled()
    await userEvent.keyboard('{Enter}')
    expect(onChange).toHaveBeenCalledExactlyOnceWith(note('B'))
  })

  it('opens on the chosen note and closes on a choice', async () => {
    function Held() {
      const [root, setRoot] = useState(note('E', -1))
      return <MusicPicker picks="note" label="Root" value={root} onChange={setRoot} />
    }
    await render(<Held />)
    await page.getByRole('button', { name: /^Root/ }).click()
    await expect.element(button('E♭')).toHaveAttribute('aria-pressed', 'true')
    await expect.element(button('E♭')).toHaveAttribute('tabindex', '0')
    await button('D♯').click()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: /^Root.*D♯/ })).toBeVisible()
  })
})

describe('a key', () => {
  it('opens on a page that has not loaded the words of the editor', async () => {
    const words: unknown = i18n.getResourceBundle('en', 'editor')
    i18n.removeResourceBundle('en', 'editor')
    const waits: string[] = []
    function Waiting() {
      waits.push('waited')
      return null
    }
    await render(
      <Suspense fallback={<Waiting />}>
        <MusicPicker picks="key" value={C_MAJOR} onChange={() => {}} />
      </Suspense>,
    )
    await page.getByRole('button', { name: /^Key/ }).click()
    await expect.element(page.getByRole('dialog')).toBeVisible()
    expect(waits).toEqual([])
    i18n.addResourceBundle('en', 'editor', words)
  })

  it('stays open while the mode changes and closes on a key', async () => {
    function Held() {
      const [key, setKey] = useState(signatureKey(-5, false))
      return <MusicPicker picks="key" value={key} onChange={setKey} />
    }
    await render(<Held />)
    await page.getByRole('button', { name: /^Key/ }).click()
    await page.getByText('Minor', { exact: true }).click()
    await expect.element(button('C♯ minor')).toHaveAttribute('aria-pressed', 'true')
    await button('E♭ minor').click()
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
    await expect.element(page.getByRole('button', { name: /E♭ minor/ })).toBeVisible()
  })

  it('is named as a Russian musician says it', async () => {
    await i18n.changeLanguage('ru')
    await render(<MusicPicker picks="key" look="open" value={C_MAJOR} onChange={() => {}} />)
    await expect.element(button('Ля мажор')).toBeVisible()
  })

  it.each([
    ['major', signatureKey(0, false), 'D♭ major', note('D', -1)],
    ['minor', signatureKey(0, true), 'C♯ minor', note('C', 1)],
  ] as const)('has one usual name for each %s key', async (_mode, value, name, tonic) => {
    const onChange = vi.fn()
    await render(
      <MusicPicker
        picks="key"
        look="open"
        oneMode
        spellings="usual"
        value={value}
        onChange={onChange}
      />,
    )
    expect(page.getByText('Minor', { exact: true }).query()).toBeNull()
    await button(name).click()
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ tonic, minor: value.minor })
  })
})

describe('several keys', () => {
  it('keeps at least one key: an empty ring is not passed on', async () => {
    const onChange = vi.fn<(keys: Key[]) => void>()
    await render(
      <MusicPicker picks="keys" look="open" label="Keys" value={[C_MAJOR]} onChange={onChange} />,
    )
    await button('C major / A minor').click()
    await expect.element(button('C major / A minor')).toHaveAttribute('aria-pressed', 'false')
    expect(onChange).not.toHaveBeenCalled()
    await button('G major / E minor').click()
    expect(onChange).toHaveBeenCalledExactlyOnceWith([signatureKey(1, false)])
  })
})

describe('a time signature', () => {
  const WRITTEN: WrittenTime = { meter: '4/4', symbol: false, hidden: false, pickup: 1 }

  it('is written at once and keeps the pickup', async () => {
    const onChange = vi.fn()
    await render(<MusicPicker picks="time" look="open" value={WRITTEN} onChange={onChange} />)
    await button('3/4').click()
    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      meter: '3/4',
      symbol: false,
      hidden: false,
      pickup: 1,
    })
  })

  it('is written once when customised, on Apply', async () => {
    const onChange = vi.fn()
    await render(<MusicPicker picks="time" look="open" value={WRITTEN} onChange={onChange} />)
    await button('Customise').click()
    const apply = page.getByRole('button', { name: 'Apply' })
    await expect.element(apply).toBeDisabled()
    await page.getByRole('switch', { name: 'Senza misura' }).click()
    expect(onChange).not.toHaveBeenCalled()
    await apply.click()
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...WRITTEN, hidden: true })
    await expect.element(page.getByRole('dialog')).not.toBeInTheDocument()
  })

  it('takes a second metre that alternates with it where the song allows one', async () => {
    const onChange = vi.fn()
    const value = { ...WRITTEN, others: [] }
    await render(<MusicPicker picks="time" look="open" value={value} onChange={onChange} />)
    await button('Customise').click()
    await page.getByRole('button', { name: /^Alternates with/ }).click()
    await expect.element(page.getByRole('option', { name: '4/4' })).not.toBeInTheDocument()
    await page.getByRole('option', { name: '3/4' }).click()
    await page.getByRole('button', { name: 'Apply' }).click()
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ ...value, others: ['3/4'], turns: true })
  })
})

describe('the tiles of a score palette', () => {
  it('offer an atonal key', async () => {
    const onChange = vi.fn()
    await render(
      <MusicPicker picks="key" look="palette" value={C_MAJOR} onChange={onChange} atonal />,
    )
    await button('Atonal (open key)').click()
    expect(onChange).toHaveBeenCalledExactlyOnceWith(OPEN_KEY)
  })

  it('show the key with no sharps or flats as chosen', async () => {
    await render(<MusicPicker picks="key" look="palette" value={C_MAJOR} onChange={() => {}} />)
    await expect.element(button('C major / A minor')).toHaveAttribute('aria-pressed', 'true')
  })
})
