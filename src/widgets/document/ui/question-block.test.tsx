import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { midi, note } from '@/shared/lib/music'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { QuestionBlock } from './QuestionBlock'

await allLocalesReady()

const C4 = midi(60)

it('offers another try only once there is something to try again, and keeps the focus', async () => {
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <QuestionBlock
          ask={{ en: 'Play any C.', ru: 'Сыграйте любое до.' }}
          said={{ notes: ['C'] }}
          answer={{
            keys: [C4],
            marks: new Map([[C4, { tone: 'scale', label: note('C') }]]),
            inOrder: false,
          }}
          listening={false}
        />
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const again = page.getByRole('button', { name: 'Again' })
  const show = page.getByRole('button', { name: 'Show the answer' })
  await expect.element(show).toBeVisible()
  expect(again.elements()).toHaveLength(0)
  await show.click()
  await expect.element(again).toHaveFocus()
  await again.click()
  await expect.element(show).toHaveFocus()
  expect(again.elements()).toHaveLength(0)
})
