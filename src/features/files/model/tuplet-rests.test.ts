import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { readDraft, writeDraft } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml'
import { readSong } from '../testing/read-song'
import { musicXmlOf } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const SILENT = readDraft({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} _'],
  hands: { rh: 'r/4', lh: 'r/4' },
})

it('keeps the ratio of a tuplet that starts with a rest', () => {
  const ratio = { num: 5, numbase: 3, unit: 8 } as const
  const step = (3 * TICKS_PER_BEAT) / 2 / ratio.num
  const five = {
    ...SILENT,
    hands: {
      rh: [1, 2, 3, 4].map((nth) => ({
        midi: midi(72),
        spelled: { letter: 'C' as const, accidental: 0 as const },
        startTick: nth * step,
        durationTicks: step,
      })),
      lh: [],
    },
    rests: [{ layer: 'rh' as const, startTick: 0, durationTicks: step, marks: { ratio } }],
  }
  const xml = musicXmlOf(writeDraft(five), {
    title: 'Five',
    headings: [],
    staffNames: [],
    piano: 'Piano',
  })
  for (const file of [xml, mscxToMusicXml(musicXmlToMscx(xml))])
    expect(readDraft(readSong(songOfMusicXml(file, 'again.musicxml')).song.music).rests).toEqual(
      five.rests,
    )
})
