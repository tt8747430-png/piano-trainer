import { describe, expect, it } from 'vitest'
import { barsOf, readDraft, type Draft } from '@/entities/piece'
import { C_MAJOR } from '@/shared/lib/music'
import { chartStart } from '../make-song'
import { copyBars, deleteBars, insertBar, pasteBars } from './bars'

const draftOf = (line: string): Draft =>
  readDraft({ key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: [line] })
const barlines = (draft: Draft) => barsOf(draft).map(({ bar }) => bar.barline)

describe('the final barline', () => {
  it('closes a new song', () => {
    const started = readDraft(chartStart(C_MAJOR, '4/4', { bars: 3 }))
    expect(barlines(started)).toEqual([undefined, undefined, 'final'])
  })

  it('stays at the end when a bar is added after it', () => {
    expect(barlines(insertBar(draftOf('{verse} C F |.'), 1))).toEqual([
      undefined,
      undefined,
      'final',
    ])
  })

  it('stays at the end when the last bar is deleted', () => {
    const draft = draftOf('{verse} C F G |.')
    expect(barlines(deleteBars(draft, { from: 2, to: 2 }))).toEqual([undefined, 'final'])
  })

  it('is not carried into the middle by a copied last bar', () => {
    const draft = draftOf('{verse} C F |.')
    const clip = copyBars(draft, { from: 1, to: 1 })
    expect(barlines(pasteBars(draft, 0, clip))).toEqual([undefined, undefined, 'final'])
    expect(barlines(pasteBars(draft, 1, clip))).toEqual([undefined, undefined, 'final'])
  })

  it('leaves a repeat at the end where it is', () => {
    expect(barlines(insertBar(draftOf('{verse} C F :|'), 1))).toEqual([
      undefined,
      'repeat',
      undefined,
    ])
  })
})
