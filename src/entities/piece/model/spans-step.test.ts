import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { chartOf, stavesOf } from './chart'
import { readDraft, writeDraft } from './draft'
import { musicOf } from './music'
import { spansOfFlags } from './spans-step'
import type { ChartPiece } from './types'

const SONG = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F', 'G C'],
} as const

describe('the step that turns slur and hairpin flags into spans', () => {
  it('places a staff’s slurs and hairpins at their notes’ bars and beats, with their options', () => {
    const body = {
      ...SONG,
      staves: [
        {
          notes:
            'C5/1[(^,slurdash,vo:slur=3+stacc=1] D5/1 E5/2[),cresc,hpless] | F5/4[dim,niente] | G5/4[/hairpin] | C5/4',
        },
      ],
    }
    expect(spansOfFlags(body)).toEqual({
      ...SONG,
      staves: [
        {
          notes: 'C5/1[vo:stacc=1] D5/1 E5/2 | F5/4 | G5/4 | C5/4',
          spans: [
            {
              kind: 'slur',
              from: { bar: 1, beat: '0' },
              to: { bar: 1, beat: '2' },
              side: 'above',
              dashed: true,
              offset: { slur: { x: 0, y: 3 } },
            },
            {
              kind: 'hairpin',
              from: { bar: 1, beat: '2' },
              to: { bar: 2, beat: '0' },
              form: 'cresc',
              poco: true,
            },
            {
              kind: 'hairpin',
              from: { bar: 2, beat: '0' },
              to: { bar: 3, beat: '0' },
              form: 'dim',
              niente: true,
            },
          ],
        },
      ],
    })
  })

  it('pairs a hand’s flags per voice and keeps an unclosed hairpin, hidden, to the hand’s last note', () => {
    const body = {
      ...SONG,
      hands: {
        rh: 'E4/2[(] F4/2[)] v2:C4/4@1[(] | G4/4[mp,dim] | E4/4 | v2:C4/2@1[)] r/2',
        lh: '- | - | - | -',
      },
    }
    expect(spansOfFlags(body)).toMatchObject({
      hands: { rh: 'E4/2 F4/2 v2:C4/4@1 | G4/4[mp] | E4/4 | v2:C4/2@1 r/2' },
      handSpans: {
        rh: [
          { kind: 'slur', voice: 2, from: { bar: 1, beat: '0' }, to: { bar: 4, beat: '0' } },
          { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } },
          {
            kind: 'hairpin',
            form: 'dim',
            from: { bar: 2, beat: '0' },
            to: { bar: 4, beat: '0' },
            hidden: true,
          },
        ],
      },
    })
  })

  it('reads the moved song, writes it back the same, and changes nothing twice', () => {
    const body = {
      ...SONG,
      staves: [{ notes: 'C5/2[(] D5/2 | E5/4[)] | F5/2[cresc] G5/2 | C5/4[/hairpin]' }],
    }
    const once = spansOfFlags(body)
    expect(spansOfFlags(once)).toEqual(once)
    const piece: ChartPiece = { ...SONG, id: 'moved', kind: 'song', title: 'Moved', ...once }
    const [staff] = stavesOf(piece)
    expect(staff?.spans).toEqual([
      { kind: 'slur', from: 0, to: 4 * TICKS_PER_BEAT },
      { kind: 'hairpin', form: 'cresc', from: 8 * TICKS_PER_BEAT, to: 12 * TICKS_PER_BEAT },
    ])
    expect(chartOf(piece).sections).toHaveLength(1)
    expect(writeDraft(readDraft(musicOf(piece))).staves).toEqual(once.staves)
  })
})
