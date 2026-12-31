import { expect, it } from 'vitest'
import { barTicks } from '@piano/music'
import { readDraft } from '@/entities/piece'
import { proofread } from './proofread'

const found = (line: string): string[] =>
  proofread(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: [`{verse} ${line}`],
    }),
  ).map(({ kind, at }) => `${kind} ${at / barTicks('4/4') + 1}`)

it.each<[string, string, string[]]>([
  ['a repeated passage', 'C |: F G :| C', []],
  ['an end repeat that goes back to the beginning', 'C F G :| C', []],
  ['a start repeat left open', 'C |: F G C', ['noRepeatEnd 2']],
  ['a second start repeat before the first is closed', '|: C F |: G C :|', ['noRepeatEnd 1']],
  ['two repeated passages', '|: C F :| |: G C :|', []],
  ['D.S. with its segno', 'C Segno F G DS C', []],
  ['D.S. without a segno', 'C F G DS C', ['noSegno 3']],
  ['D.S. with the segno only after it', 'C F DS Segno G C', ['noSegno 2']],
  ['D.C. al Coda with both signs', 'C ToCoda F G DC.Coda Coda C', []],
  ['To Coda without a coda', 'C ToCoda F G DC.Coda C', ['noCoda 1']],
  ['al Coda without either sign', 'C F G DC.Coda C', ['noCoda 3']],
  ['al Coda without To Coda', 'C F G DC.Coda Coda C', ['noToCoda 3']],
  ['D.C. al Fine with its Fine', 'C F Fine G C DC.Fine', []],
  ['D.C. al Fine without a Fine', 'C F G C DC.Fine', ['noFine 4']],
  ['two endings, the last without an end repeat', '|: C [1 F :| [2 G C', []],
  ['one ending that is left out the second time', '|: C [1 F :| G C', []],
  ['an ending for several times', '|: C [1-2 F :| [3 G C', []],
  ['endings shared out between the times', '|: C [1,3 F :| [2,4 G :| C', []],
  ['a first ending that leads back by D.C.', 'C [1 F DC [2 G C', []],
  ['a missing second ending', '|: C [1 F :| [3 G C', ['endingNumber 3']],
  ['a second ending without a first', '|: C F :| [2 G C', ['endingNumber 3']],
  ['a first ending without a repeat', 'C [1 F [2 G C', ['endingRepeat 2']],
  ['a start repeat its first ending leaves open', '|: C [1 F [2 G C', ['endingRepeat 2']],
])('reads %s', (_, line, issues) => {
  expect(found(line)).toEqual(issues)
})
