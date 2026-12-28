import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { note } from '@piano/music'
import '@/styles/index.css'
import { MusicSign } from './MusicSign'

it('is read out only when it has a label', async () => {
  const { container } = await render(
    <>
      <MusicSign sign="gClef" />
      <MusicSign sign={{ clef: 'bass' }} label="Bass clef" />
    </>,
  )
  await expect.element(page.getByRole('img', { name: 'Bass clef' })).toBeVisible()
  expect(page.getByRole('img').elements()).toHaveLength(1)
  expect(container.querySelectorAll('svg')).toHaveLength(2)
})

it.each([
  ['three sharps', { tonic: note('A'), minor: false }, 3],
  ['two flats', { tonic: note('G'), minor: true }, 2],
  ['none without a key', { tonic: note('C'), minor: false, open: true as const }, 0],
])('draws %s', async (_, key, signs) => {
  const { container } = await render(<MusicSign sign={{ key }} />)
  expect(container.querySelectorAll('[data-smufl]')).toHaveLength(signs)
})
