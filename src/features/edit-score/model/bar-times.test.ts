import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { barsOf, readDraft, writeDraft, type Draft } from '@/entities/piece'
import {
  deleteBars,
  insertBar,
  insertBarBefore,
  joinBars,
  lengthenBar,
  removeTime,
  setBarTicks,
  setPickupTicks,
  splitBar,
  unrollRepeats,
} from './bars'
import { setTime } from './meters'
import { closeGap, makeRoom } from './notes'

const beat = (n: number) => n * TICKS_PER_BEAT
const song = (line: string, rh = 'C5/4 | D5/4 | E5/4', meter: '4/4' | '3/4' = '4/4'): Draft =>
  readDraft({
    key: 'C',
    meter,
    tempo: 80,
    pattern: 'r1',
    lines: [`{verse} ${line}`],
    hands: { rh, lh: rh.replaceAll(/[^|]+/g, ' - ').trim() },
  })
const line = (draft: Draft) => writeDraft(draft).lines[0]?.replace('{verse} ', '')
const rh = (draft: Draft) => writeDraft(draft).hands?.rh

const EVERYWHERE = { scope: 'global', stop: null } as const
const MID = 'C {tempo=60 at=2} F G'
const START = 'C {tempo=60} F G'
const INNER = 'C {barline=double at=3} F G'

it.each<[string, Draft, string]>([
  ['a bar added before it', insertBarBefore(song(MID), 1), 'C _ {tempo=60 at=2} F G'],
  ['a bar added before its start', insertBarBefore(song(START), 1), 'C {tempo=60} _ F G'],
  ['its bar deleted', deleteBars(song(MID), { from: 1, to: 1 }), 'C G'],
  [
    'its bar deleted, from the start',
    deleteBars(song(START), { from: 1, to: 1 }),
    'C {tempo=60} G',
  ],
  [
    'a bar with its own tempo later on after the deleted one',
    deleteBars(song('C {tempo=60} F {tempo=90 at=2} G'), { from: 1, to: 1 }),
    'C {tempo=60} {tempo=90 at=2} G',
  ],
  ['its bar cut before it', setBarTicks(song(MID), 1, beat(2)), 'C F@2 G'],
  ['its bar cut after it', setBarTicks(song(MID), 1, beat(3)), 'C {tempo=60 at=2} F@3 G'],
  ['a barline cut off', setBarTicks(song(INNER), 1, beat(2)), 'C F@2 G'],
  [
    'time taken out before it',
    removeTime(song(MID), { from: beat(4), to: beat(5) }),
    'C {tempo=60 at=1} F@3 G',
  ],
  ['time taken out over it', removeTime(song(MID), { from: beat(5), to: beat(7) }), 'C F@2 G'],
  [
    'a barline after time taken out',
    removeTime(song(INNER), { from: beat(4), to: beat(5) }),
    'C {barline=double at=2} F@3 G',
  ],
  [
    'its bar lengthened before it',
    lengthenBar(song(MID), beat(5), beat(1)),
    'C {tempo=60 at=3} F@5 G',
  ],
  [
    'a pickup shortened',
    setPickupTicks(song('{tempo=60 at=2} C@3 F G', 'C5/3 | D5/4 | E5/4'), beat(2)),
    '{tempo=60 at=1} C@2 F G',
  ],
  [
    'room made everywhere',
    makeRoom(song(MID, 'C5/4 | D5/4 | r/4'), 'rh', beat(5), beat(1), EVERYWHERE),
    'C {tempo=60 at=3} F _@1-G@3 _',
  ],
  [
    'a gap closed everywhere',
    closeGap(song(MID), 'rh', { from: beat(4), to: beat(5) }, EVERYWHERE),
    'C {tempo=60 at=1} _@3-G@1 _',
  ],
  ['bars joined', joinBars(song(MID), { from: 0, to: 1 }), '{tempo=60 at=6} C@4-F@4 G'],
  ['its bar split before it', splitBar(song(MID), beat(5)), 'C F@1 {tempo=60 at=1} F@3 G'],
])('a tempo or barline inside a bar stays on its beat: %s', (_what, next, expected) => {
  expect(line(next)).toBe(expected)
})

it('keeps a later tempo mark and its beat when the song is counted anew', () => {
  const waltz = song('C {tempo=90} F {tempo=60 at=2} G', 'C5/3 | D5/3 | E5/3', '3/4')
  const counted = setTime(waltz, 0, { meter: '6/8' })
  expect(line(counted)).toBe('C {tempo=90 unit=4} F {tempo=60 at=4:3 unit=4} G')
})

it.each<[string, Draft, string]>([
  ['its closing bar', deleteBars(song('|: C F :| G'), { from: 1, to: 1 }), '|: C :| G'],
  ['its opening bar', deleteBars(song('|: C F :| G'), { from: 0, to: 0 }), '|: F :| G'],
  ['the whole repeat', deleteBars(song('C |: F :| G'), { from: 1, to: 1 }), 'C G'],
  [
    'the end of one and the start of the next',
    deleteBars(song('|: C F :| |: G A :|', 'C5/4 | D5/4 | E5/4 | F5/4'), { from: 1, to: 2 }),
    '|: C :| |: A :|',
  ],
  [
    'the bars from the top to an unopened end',
    deleteBars(song('C F :| G'), { from: 0, to: 1 }),
    'G',
  ],
])('a repeat stays whole when bars are deleted: %s', (_what, next, expected) => {
  expect(line(next)).toBe(expected)
})

it.each<[string, Draft, string]>([
  [
    'a bar added inside it',
    insertBar(song('C F G', 'C5/6 | r/2 D5/2 | r/4'), 0),
    'C5/4 | r/4 | C5/2 D5/2 | r/4',
  ],
  [
    'a repeat written out',
    unrollRepeats(song('|: C F :| G', 'C5/6 | r/2 D5/2 | E5/4')),
    'C5/6 | r/2 D5/2 | C5/6 | r/2 D5/2 | E5/4',
  ],
  [
    'a repeat that goes back',
    unrollRepeats(song('|: C :| F G', 'C5/6 | r/2 D5/2 | E5/4')),
    'C5/4 | C5/6 | r/2 D5/2 | E5/4',
  ],
])('a held note keeps sounding: %s', (_what, next, expected) => {
  expect(rh(next)).toBe(expected)
})

it('chords that come together in one bar are played the same way, as the saved bar says', () => {
  const draft = setTime(song('C:1 F', 'C5/4 | D5/4'), 0, { meter: '5/4' })
  expect(barsOf(draft)[0]?.bar.chords.map((chord) => chord.method)).toEqual(['1', '1'])
  expect(readDraft(writeDraft(draft)).sections).toEqual(draft.sections)
})
