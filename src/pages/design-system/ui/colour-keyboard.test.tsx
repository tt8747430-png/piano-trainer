import '@/styles/index.css'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { ColourKeyboard } from './ColourKeyboard'

it('stands every black key over the line between two white keys', async () => {
  await allLocalesReady()
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <ColourKeyboard />
    </ServicesProvider>,
  )
  const keys = page.getByRole('group', { name: 'The nine colour families' }).element()
  const edges = [...keys.querySelectorAll('button')]
    .slice(1)
    .map((key) => key.getBoundingClientRect().left)
  const centres = [...keys.querySelectorAll(':scope > span')].map((key) => {
    const { left, width } = key.getBoundingClientRect()
    return left + width / 2
  })
  const away = centres.map((centre) => Math.min(...edges.map((edge) => Math.abs(edge - centre))))
  expect(Math.max(...away)).toBeLessThan(6)
})
