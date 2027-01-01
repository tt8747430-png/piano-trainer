import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { bookPatternOf, composePatterns } from '@/entities/pattern'
import { unchanging } from '@/shared/lib'
import { barsOf, readDraft } from '@/entities/piece'
import { accompany } from './accompany'

it('a note held from before ends where the accompaniment begins', () => {
  const draft = readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: ['{verse} C F'],
    hands: { rh: 'C5/2 G5/6 | r/4', lh: 'C3/4 | F3/4' },
  })
  const pattern = bookPatternOf({ id: 'held', name: { en: '', ru: '' }, rh: 'mel', lh: 'o' })
  const patterns = composePatterns([{ items: () => [pattern], subscribe: unchanging }])
  const second = barsOf(draft)[1]?.start ?? 0
  const written = accompany(
    draft,
    second,
    second + 4 * TICKS_PER_BEAT,
    { pattern: pattern.id, rh: null, lh: null, inversion: null, nearest: false },
    patterns,
  )
  const held = written.hands.rh.filter((n) => n.startTick < second)
  expect(held.map((n) => (n.startTick + n.durationTicks) / TICKS_PER_BEAT)).toEqual([2, 4])
})
