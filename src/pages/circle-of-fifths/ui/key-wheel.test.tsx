import { KeyLetters, NoteSpelling } from '@piano/ui/lib'
import { afterEach, expect, it } from 'vitest'
import { cdp } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { circleKey, note, noteSpeller, pitchClass } from '@piano/music'
import '@/styles/index.css'
import { KeyWheel } from './KeyWheel'

await allLocalesReady()

const READABLE = 4.5

const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true })

function luminance(colour: string): number {
  if (!canvas) throw new Error('no canvas')
  canvas.clearRect(0, 0, 1, 1)
  canvas.fillStyle = colour
  canvas.fillRect(0, 0, 1, 1)
  const [red = 0, green = 0, blue = 0] = [...canvas.getImageData(0, 0, 1, 1).data].map((part) => {
    const share = part / 255
    return share <= 0.03928 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(one: string, other: string): number {
  const [dark = 0, light = 0] = [luminance(one), luminance(other)].sort((a, b) => a - b)
  return (light + 0.05) / (dark + 0.05)
}

function hardToRead(container: Element): string[] {
  const names = container.querySelectorAll('span[aria-hidden]')
  return [...container.querySelectorAll('path[role=button]')].flatMap((wedge, index) => {
    const name = names[index]
    if (!name) return [`no name ${index}`]
    const ratio = contrast(getComputedStyle(name).color, getComputedStyle(wedge).fill)
    return ratio < READABLE ? [`${name.textContent} ${ratio.toFixed(2)}`] : []
  })
}

const contrastAsked = (value: 'more' | 'no-preference') =>
  cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-contrast', value }] })

afterEach(async () => {
  delete document.documentElement.dataset.theme
  await contrastAsked('no-preference')
})

it.each([
  ['light', 'major', 'no-preference'],
  ['light', 'minor', 'no-preference'],
  ['dark', 'major', 'no-preference'],
  ['dark', 'minor', 'no-preference'],
  ['light', 'major', 'more'],
  ['light', 'minor', 'more'],
  ['dark', 'major', 'more'],
  ['dark', 'minor', 'more'],
] as const)(
  'every key is readable on its wedge: %s, %s key, contrast %s',
  async (theme, ring, asked) => {
    await contrastAsked(asked)
    document.documentElement.dataset.theme = theme
    const { container } = await render(
      <KeyWheel
        label="Key"
        value={circleKey(pitchClass(ring === 'major' ? 0 : 9), ring === 'minor')}
        onChoose={() => {}}
      />,
    )
    expect(container.querySelectorAll('path[role=button]')).toHaveLength(30)
    expect(hardToRead(container)).toEqual([])
  },
)

it('offers the keys at the bottom in both spellings and marks the one chosen', async () => {
  const { container } = await render(
    <KeyWheel label="Key" value={{ tonic: note('G', -1), minor: false }} onChoose={() => {}} />,
  )
  const wedge = (name: string) => container.querySelector(`path[aria-label="${name}"]`)
  expect(wedge('F♯ major')?.getAttribute('aria-pressed')).toBe('false')
  expect(wedge('G♭ major')?.getAttribute('aria-pressed')).toBe('true')
  expect(wedge('D♯ minor')).not.toBeNull()
  expect(wedge('E♭ minor')).not.toBeNull()
})

it('writes H on the wedge that is named H major', async () => {
  const none = { C: '', D: '', E: '', F: '', G: '', A: '', B: '' }
  const german = noteSpeller('german', none)
  const { container } = await render(
    <NoteSpelling value={german}>
      <KeyLetters value={german}>
        <KeyWheel label="Key" value={{ tonic: note('C'), minor: false }} onChoose={() => {}} />
      </KeyLetters>
    </NoteSpelling>,
  )
  const wedges = [...container.querySelectorAll('path[role=button]')]
  const labels = [...container.querySelectorAll('span[aria-hidden]')]
  const written = (name: string) =>
    labels[wedges.findIndex((wedge) => wedge.getAttribute('aria-label') === name)]?.textContent
  expect(written('H major')).toBe('H')
  expect(written('B major')).toBe('B')
  expect(written('H minor')).toBe('Hm')
})
