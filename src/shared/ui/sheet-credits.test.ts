import { describe, expect, it } from 'vitest'
import {
  CREDITS_GAP,
  hasCredits,
  PAGE_HEAD_GAP,
  pageHeadRoom,
  type SheetCreditLines,
} from './sheet-credits'

describe('a score’s head on its first page (A28, the boards’ A4PAGE)', () => {
  it('takes the title, the subtitle’s row, then the taller side of the credits row', () => {
    const title = pageHeadRoom({})
    expect(pageHeadRoom({ subtitle: 'Hymn' })).toBe(title + CREDITS_GAP + 24)
    expect(pageHeadRoom({ composer: 'Bach', arranger: 'Me', lyricist: 'Luther' })).toBe(
      title + PAGE_HEAD_GAP + 18 * 2,
    )
  })

  it('prints nothing for a score with only its source, year or copyright', () => {
    const kept: SheetCreditLines & Record<'source' | 'year' | 'copyright', string> = {
      source: 'Hymnal',
      year: '1779',
      copyright: 'Public domain',
    }
    expect(hasCredits(kept)).toBe(false)
    expect(pageHeadRoom(kept)).toBe(pageHeadRoom({}))
  })
})
