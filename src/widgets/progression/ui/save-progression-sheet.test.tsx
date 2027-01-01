import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createPracticeLibraryStore, personalProgressionSource } from '@/entities/practice-library'
import { composeProgressions, ProgressionsProvider } from '@/entities/progression-library'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { C_MAJOR, keyParam, midi } from '@piano/music'
import { SaveProgressionSheet, type KeepStart } from './SaveProgressionSheet'

await allLocalesReady()

const CONNECTED = { state: 'connected', devices: ['P-45'] } as const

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
        midi: { ...keyboard.port, current: () => CONNECTED },
        arranger: createWebArranger(),
      }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <ProgressionsProvider repository={progressions}>
          <SaveProgressionSheet
            open
            onOpenChange={() => {}}
            start={{ name: 'Evening', line: 'I-V-vi-IV', key: keyParam(C_MAJOR), ...start }}
            onKept={onKept}
          />
        </ProgressionsProvider>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const strike = (...keys: number[]) => {
    for (const key of keys) keyboard.press(midi(key))
    for (const key of keys) keyboard.lift(midi(key))
  }
  return { keyboard, onKept, progressions, strike }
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

it('shows the chord while it is held, and takes the last one back from the piano', async () => {
  const { keyboard, strike } = await openSheet({ example: true })
  const chords = page.getByRole('list', { name: 'Play the chords' })
  const line = page.getByRole('textbox', { name: 'Numerals or chords' })
  await expect.element(chords.getByText('Play a chord')).toBeVisible()
  for (const key of [48, 52, 55]) keyboard.press(midi(key))
  await expect.element(chords.getByText('C', { exact: true })).toBeVisible()
  await expect.element(chords.getByRole('button')).not.toBeInTheDocument()
  for (const key of [48, 52, 55]) keyboard.lift(midi(key))
  await expect.element(chords.getByRole('button', { name: 'C, I' })).toBeVisible()
  strike(53, 57, 60)
  await expect.element(chords.getByRole('button', { name: 'F, IV' })).toBeVisible()
  strike(60, 61, 62, 63)
  await expect.element(line).toHaveValue('I')
  strike(60, 61)
  await expect.element(chords.getByText('Not a chord, play it again')).toBeVisible()
  await page.getByRole('button', { name: 'Take back the last chord' }).click()
  await expect.element(line).toHaveValue('')
  await expect.element(chords.getByText('Play a chord')).toBeVisible()
})

it('finds the key of the chords played and names the progression, until it is named by hand', async () => {
  const { strike } = await openSheet({ name: '', example: true })
  const line = page.getByRole('textbox', { name: 'Numerals or chords' })
  const name = page.getByRole('textbox', { name: 'Name' })
  await expect.element(name).toHaveValue('')
  for (const [chord, numerals] of [
    [[55, 59, 62], 'V'],
    [[50, 54, 57], 'V II'],
    [[52, 55, 59], 'I V vi'],
    [[48, 52, 55], 'I V vi IV'],
  ] as const) {
    strike(...chord)
    await expect.element(line).toHaveValue(numerals)
  }
  await expect.element(name).toHaveValue('Four chords')
  await name.fill('Mine')
  strike(60, 61, 62, 63)
  await expect.element(line).toHaveValue('I V vi')
  await expect.element(name).toHaveValue('Mine')
})
