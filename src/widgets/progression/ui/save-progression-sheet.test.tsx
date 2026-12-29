import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createPracticeLibraryStore, personalProgressionSource } from '@/entities/practice-library'
import { composeProgressions, ProgressionsProvider } from '@/entities/progression-library'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { C_MAJOR, keyParam } from '@piano/music'
import { SaveProgressionSheet } from './SaveProgressionSheet'

await allLocalesReady()

it('keeps no progression while its line can’t be read, and says so', async () => {
  const onKept = vi.fn()
  const progressions = composeProgressions([
    personalProgressionSource(createPracticeLibraryStore()),
  ])
  await render(
    <ProgressionsProvider repository={progressions}>
      <SaveProgressionSheet
        open
        onOpenChange={() => {}}
        start={{ name: 'Evening', line: 'I-V-vi-IV', key: keyParam(C_MAJOR) }}
        onKept={onKept}
      />
    </ProgressionsProvider>,
  )
  const line = page.getByRole('textbox', { name: 'Numerals or chords' })
  const create = page.getByRole('button', { name: 'Create progression' })
  await line.fill('I V zz IV')
  await create.click()
  await expect.element(page.getByText('This progression can’t be read.')).toBeVisible()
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
