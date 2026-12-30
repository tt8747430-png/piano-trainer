import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { Button } from './Button'
import { ButtonPlaceContext, type ButtonPlace } from './button-place'
import { elementIn, elementsIn } from './lib'
import { PlayButton } from './PlayButton'

await allLocalesReady()

const SECTIONS = ['Tritone', 'What an altered dominant is and does']

it.each<ButtonPlace>(['foot', 'header', 'row'])(
  'holds its size in the %s when its words change among those it may show',
  async (place) => {
    const sizeOf = async (words: string) => {
      const screen = await render(
        <ButtonPlaceContext value={place}>
          <Button roomFor={SECTIONS}>{words}</Button>
        </ButtonPlaceContext>,
      )
      await document.fonts.ready
      const button = elementIn(screen.container, 'button', HTMLElement)
      const size = [button?.offsetWidth, button?.offsetHeight]
      await screen.unmount()
      return size
    }
    expect(await sizeOf('Tritone')).toEqual(await sizeOf('What an altered dominant is and does'))
  },
)

it('says only the words it shows', async () => {
  const screen = await render(<Button roomFor={SECTIONS}>Tritone</Button>)
  await expect.element(screen.getByRole('button', { name: 'Tritone', exact: true })).toBeVisible()
  expect(screen.container.textContent).toBe('Tritone')
})

it('stays as wide while it plays', async () => {
  const widthOf = async (playing: boolean) => {
    const screen = await render(
      <PlayButton playing={playing} onPlay={() => undefined}>
        Play the scale
      </PlayButton>,
    )
    await document.fonts.ready
    const width = elementIn(screen.container, 'button', HTMLElement)?.offsetWidth
    await screen.unmount()
    return width
  }
  expect(await widthOf(true)).toBe(await widthOf(false))
})

it('breaks a word too long for the bar rather than cutting it', async () => {
  const long = 'Доминантсептаккорд к следующему аккорду'
  const screen = await render(
    <div lang="ru" style={{ width: 90, display: 'flex' }}>
      <ButtonPlaceContext value="foot">
        <Button roomFor={[long]}>{long}</Button>
      </ButtonPlaceContext>
    </div>,
  )
  await document.fonts.ready
  const words = elementsIn(screen.container, 'span', HTMLElement).find(
    (each) => each.textContent === long && each.children.length === 0,
  )
  expect(words?.scrollWidth).toBeLessThanOrEqual(words?.clientWidth ?? 0)
})
