import { useKeyName, type Locale } from '@piano/ui/lib'
import { I18nextProvider } from 'react-i18next'
import { beforeAll, expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import { note, type Key } from '@piano/music'
import { allLocalesReady, i18n, InLocale, useScaleName } from '.'
import { useTranslation } from 'react-i18next'

beforeAll(allLocalesReady)

function Named({ of }: { of: Key }) {
  const { t } = useTranslation('music')
  const keyName = useKeyName()
  const scaleName = useScaleName()
  return (
    <p>
      {[
        keyName(of),
        scaleName(of.tonic, 'natural'),
        t('progression.playIn', { key: keyName(of) }),
      ].join(' | ')}
    </p>
  )
}

const said = async (locale: Locale, of: Key) => {
  const { container } = await render(
    <I18nextProvider i18n={i18n}>
      <InLocale locale={locale}>
        <Named of={of} />
      </InLocale>
    </I18nextProvider>,
  )
  await expect.poll(() => container.textContent).not.toBe('')
  return container.textContent
}

it('names a key in Russian by its syllable, small inside a sentence', async () => {
  expect(await said('ru', { tonic: note('B', -1), minor: false })).toBe(
    'Си-бемоль мажор | Си-бемоль натуральный минор | Сыграть в\u00a0тональности си-бемоль мажор',
  )
  expect(await said('ru', { tonic: note('F', 1), minor: true })).toContain('Фа-диез минор')
})

it('keeps the letter in English', async () => {
  expect(await said('en', { tonic: note('B', -1), minor: false })).toContain('B♭ major')
})

it('names the mode of a modal key', async () => {
  const dorian: Key = { tonic: note('D'), minor: true, mode: 'dorian' }
  expect(await said('en', dorian)).toContain('D Dorian |')
  expect(await said('ru', dorian)).toContain('Ре дорийский |')
})
