import { expect, it } from 'vitest'
import { chordSkill, parseNoteName } from '@piano/music'
import type { JamBar, JamChord } from '@/features/jam'
import { chordAnswer } from './jam-run'

const root = parseNoteName('D')
if (!root) throw new Error('not a note')
const DM7: JamChord = { degree: 1, root, quality: 'm7' }

it.each<[string, JamBar, boolean | null]>([
  ['the chord asked for, in time', { asked: DM7, played: DM7, mark: 'onTime' }, true],
  ['another chord', { asked: DM7, played: null, mark: 'wrong' }, false],
  ['your own chord', { asked: null, played: DM7, mark: 'late' }, true],
  ['your own chord a second time', { asked: null, played: DM7, mark: 'again' }, null],
  ['no chord of the key', { asked: null, played: null, mark: 'wrong' }, null],
])('says what %s shows of the chord type', (_what, bar, correct) => {
  expect(chordAnswer(bar)).toEqual(correct === null ? null : { skill: chordSkill('m7'), correct })
})
