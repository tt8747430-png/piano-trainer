import { expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { arrangeDraft } from './arrange-draft'
import { proofread } from './proofread'

const opened = () =>
  readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C F'],
    hands: { rh: 'C5/4 | F5/4', lh: 'C3/4 | F3/4' },
  })

it('reads a draft once however many places show it, and again after an edit', () => {
  const draft = opened()
  expect(arrangeDraft(draft)).toBe(arrangeDraft(draft))
  expect(arrangeDraft(draft, { unfold: true })).toBe(arrangeDraft(draft, { unfold: true }))
  expect(arrangeDraft(draft, { unfold: true })).not.toBe(arrangeDraft(draft))
  expect(proofread(draft)).toBe(proofread(draft))
  expect(arrangeDraft({ ...draft, tempo: 90 })).not.toBe(arrangeDraft(draft))
})
