import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createPracticeLibraryStore, personalProgressionSource } from '@/entities/practice-library'
import { composeProgressions, ProgressionsProvider } from '@/entities/progression-library'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { C_MAJOR, keyParam, midi } from '@piano/music'
import { SaveProgressionSheet, type KeepStart } from './SaveProgressionSheet'

await allLocalesReady()

async function openSheet(start: Partial<KeepStart>) {
  const keyboard = pretendKeyboard()
  const onKept = vi.fn()
  const progressions = composeProgressions([
    personalProgressionSource(createPracticeLibraryStore()),
  ])
  await render(
    <ServicesProvider
      services={{
        audio: createWebAudioOutput(),
        midi: keyboard.port,
        arranger: createWebArranger(),
      }}
    >
      <ProgressionsProvider repository={progressions}>
        <SaveProgressionSheet
          open
          onOpenChange={() => {}}
          start={{ name: 'Evening', line: 'I-V-vi-IV', key: keyParam(C_MAJOR), ...start }}
          onKept={onKept}
        />
      </ProgressionsProvider>
    </ServicesProvider>,
  )
  const strike = (...keys: number[]) => {
    for (const key of keys) keyboard.press(midi(key))
    for (const key of keys) keyboard.lift(midi(key))
  }
  return { onKept, progressions, strike }
}

it('keeps no progression while its line can’t be read, and says so', async () => {
  const { onKept, progressions } = await openSheet({})
  const line = page.getByRole('textbox', { name: 'Numerals or chords' })
  const create = page.getByRole('button', { name: 'Create' })
  await line.fill('I V zz IV')
  await create.click()
  await expect.element(page.getByText('“zz” isn’t a numeral or a chord.')).toBeVisible()
  expect(progressions.items()).toEqual([])
  await line.fill('')
  await create.click()
  await expect.element(page.getByText('This can’t be empty.')).toBeVisible()
  expect(progressions.items()).toEqual([])
  await line.fill('I V IV')
  await create.click()
  expect(progressions.items().map(({ major }) => major)).toEqual(['I-V-IV'])
  expect(onKept).toHaveBeenCalledOnce()
})

it('writes the chords played over the example, and after a line of one’s own', async () => {
  const { strike } = await openSheet({ example: true })
  const line = page.getByRole('textbox', { name: 'Numerals or chords' })
  strike(48, 52, 55)
  await expect.element(line).toHaveValue('I')
  strike(53, 57, 60)
  await expect.element(line).toHaveValue('I IV')
  await line.fill('')
  strike(55, 59, 62)
  await expect.element(line).toHaveValue('V')
  await line.fill('vi zz')
  strike(48, 52, 55)
  await expect.element(line).toHaveValue('vi zz')
  await line.fill('vi')
  strike(48, 52, 55)
  await expect.element(line).toHaveValue('vi I')
})
