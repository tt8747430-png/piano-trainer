import { expect, it } from 'vitest'
import { bookPatternOf, composePatterns } from '@/entities/pattern'
import { pieceById } from '@/entities/piece'
import { keepContent } from '@/shared/api/content'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { unchanging } from '@/shared/lib'
import { patternSample } from './pattern-sample'

keepContent(SNAPSHOT_FIXTURE)

it('plays a pattern at the tempo of the song under it, and leaves that tempo off the staff', () => {
  const pattern = bookPatternOf({
    id: 'unkept',
    name: { en: '', ru: '' },
    rh: 'mel',
    lh: 'o',
  })
  const song = pieceById('house')
  if (!song) throw new Error('the test content has the song')
  const patterns = composePatterns([{ items: () => [pattern], subscribe: unchanging }])
  const sample = patternSample(pattern, patterns, song)
  expect(sample.tempo).toBe(song.tempo)
  expect(sample.music.bars.filter((bar) => bar.tempo !== undefined)).toStrictEqual([])
})
