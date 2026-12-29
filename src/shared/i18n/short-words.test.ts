import { beforeAll, describe, expect, it } from 'vitest'
import { everyLocaleReady, i18n } from '.'

describe('short words in the interface', () => {
  beforeAll(() => everyLocaleReady(['common', 'practice']))

  it('stay with the word after them in Russian', () => {
    expect(i18n.getFixedT('ru', 'common')('midi.listen')).toBe('Играть на\u00a0MIDI-клавиатуре')
  })

  it('are left as they are in English', () => {
    expect(i18n.getFixedT('en', 'common')('midi.listen')).toBe('Listen to a MIDI keyboard')
  })
})
