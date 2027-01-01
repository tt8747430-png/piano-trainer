import { describe, expect, it } from 'vitest'
import { readMusicXml } from './read'

const lyric = (line: number | string, text: string) =>
  `<lyric number="${line}"><syllabic>single</syllabic><text>${text}</text></lyric>`

const part = (id: string, lyrics: string) =>
  `<part id="${id}"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
  <note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><type>whole</type>${lyrics}</note></measure></part>`

const sung = (...parts: string[]) =>
  readMusicXml(`<?xml version="1.0"?><score-partwise version="4.0"><part-list>${parts
    .map((_, at) => `<score-part id="P${at}"><part-name>Voice ${at}</part-name></score-part>`)
    .join('')}</part-list>${parts.map((lyrics, at) => part(`P${at}`, lyrics)).join('')}
</score-partwise>`)?.notes.map((note) => note.lyrics?.map((syllable) => syllable?.text ?? null))

describe('the lines words are written on', () => {
  it('close up over a line nobody sings', () => {
    expect(sung(lyric(1, 'one') + lyric(3, 'two'))).toEqual([['one', 'two']])
  })

  it('stay apart where another voice sings the line between', () => {
    expect(sung(lyric(1, 'one') + lyric(3, 'three'), lyric(2, 'two'))).toEqual([
      ['one', null, 'three'],
      [null, 'two'],
    ])
  })

  it.each([[['chorus', 1]], [[2, 'chorus']], [[1, 'chorus']]])(
    'keep a named line beside the numbered ones: %j',
    (lines) => {
      const sungLines = sung(lines.map((line) => lyric(line, String(line))).join(''))
      expect(sungLines?.[0]?.toSorted()).toEqual(lines.map(String).toSorted())
    },
  )
})
