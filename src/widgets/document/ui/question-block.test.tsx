import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { midi, note } from '@piano/music'
import { ServicesProvider } from '@/shared/lib/services'
import { elementsIn } from '@piano/ui/lib'
import '@/styles/index.css'
import { QuestionBlock } from './QuestionBlock'

await allLocalesReady()

const C4 = midi(60)

const block = (listening: boolean) => (
  <ServicesProvider
    services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
  >
    <SettingsStoreProvider store={createSettingsStore()}>
      <QuestionBlock
        ask={{ en: 'Play any C.', ru: 'Сыграйте любое до.' }}
        said={{ notes: ['C'] }}
        answer={{
          keys: [C4],
          marks: new Map([[C4, { tone: 'scale', note: note('C') }]]),
          inOrder: false,
          opensAt: C4,
        }}
        listening={listening}
      />
    </SettingsStoreProvider>
  </ServicesProvider>
)

it('offers another try only once there is something to try again, and keeps the focus', async () => {
  await render(block(false))
  const again = page.getByRole('button', { name: 'Retry' })
  const show = page.getByRole('button', { name: 'Show answer' })
  await expect.element(show).toBeVisible()
  expect(again.elements()).toHaveLength(0)
  await show.click()
  await expect.element(again).toHaveFocus()
  await again.click()
  await expect.element(show).toHaveFocus()
  expect(again.elements()).toHaveLength(0)
})

it('shows the microphone as on only while the question waits for an answer', async () => {
  vi.spyOn(navigator.mediaDevices, 'getUserMedia').mockReturnValue(new Promise(() => {}))
  await render(block(true))
  const microphone = page.getByRole('button', { name: /microphone/i })
  await microphone.click()
  await expect.element(microphone).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'Show answer' }).click()
  await expect.element(microphone).toHaveAttribute('aria-pressed', 'false')
  await expect.element(microphone).toBeDisabled()
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect.element(microphone).toHaveAttribute('aria-pressed', 'true')
})

it('goes on hearing the microphone after a wrong answer', async () => {
  vi.spyOn(navigator.mediaDevices, 'getUserMedia').mockReturnValue(new Promise(() => {}))
  await render(block(true))
  const microphone = page.getByRole('button', { name: /microphone/i })
  await microphone.click()
  await page.getByRole('button', { name: /^D ?4/ }).click()
  await expect.element(page.getByText(/^Not quite/)).toBeVisible()
  await expect.element(microphone).toBeEnabled()
  await expect.element(microphone).toHaveAttribute('aria-pressed', 'true')
})

it('prints no key names until it is answered', async () => {
  const { container } = await render(block(false))
  const printed = () =>
    elementsIn(container, '[data-glyph]', HTMLElement).map((name) =>
      name.getAttribute('data-glyph'),
    )
  await expect.element(page.getByRole('button', { name: 'Show answer' })).toBeVisible()
  expect(printed()).toEqual([])
  await page.getByRole('button', { name: 'Show answer' }).click()
  await expect.poll(printed).toContain('C5')
})

it('brings what it says about an answer into sight', async () => {
  await render(
    <div data-testid="lesson" style={{ height: 240, overflow: 'auto' }}>
      {block(false)}
      <div style={{ height: 600 }} />
    </div>,
  )
  const lesson = page.getByTestId('lesson').element()
  const key = page.getByRole('button', { name: /^C ?4/ }).element()
  if (key instanceof HTMLElement) key.click()
  const said = page.getByRole('status')
  await expect.element(said).toHaveTextContent('Correct')
  await expect
    .poll(() => said.element().getBoundingClientRect().bottom)
    .toBeLessThanOrEqual(lesson.getBoundingClientRect().bottom)
})
