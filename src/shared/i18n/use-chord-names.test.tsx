import { afterEach, expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { i18n } from '.'
import { useQualityName } from './use-quality-name'
import { useVoicingName } from './use-voicing-name'

afterEach(() => i18n.changeLanguage('en'))

it('keeps a short preposition with the word after it in the names of chords', async () => {
  await i18n.changeLanguage('ru')
  const quality = await renderHook(() => useQualityName())
  const voicing = await renderHook(() => useVoicingName())
  expect(quality.result.current('s69')).toBe('Мажорное трезвучие с\u00a0секстой и\u00a0ноной')
  expect(voicing.result.current('borrowed')).toContain('С\u00a0заимствованным')
})
