import { expect, it } from 'vitest'
import { tokens } from '@piano/tokens'
import en from '@/shared/i18n/locales/en/design.json'

it('says when to use every text size, corner, shadow and layer', () => {
  const steps = [...Object.keys(tokens.theme), ...Object.keys(tokens.day)].filter(
    (name) => /^(text|radius|z-index|elevation)-/.test(name) && !name.endsWith('--line-height'),
  )
  expect(steps.filter((name) => !Object.hasOwn(en.uses, name))).toEqual([])
  expect(Object.keys(en.uses).filter((name) => !steps.includes(name))).toEqual([])
})
