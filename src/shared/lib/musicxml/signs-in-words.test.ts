import { expect, it } from 'vitest'
import { mscxToMusicXml } from './mscx'
import { readMusicXml } from './read'

const whole = (lyric = '') =>
  `<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type>${lyric}</note>`
const scoreWith = (direction: string, lyric?: string) =>
  readMusicXml(`<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes>${direction}${whole(lyric)}</measure></part></score-partwise>`)
const words = (...pieces: readonly string[]) =>
  `<direction placement="below"><direction-type>${pieces.map((piece) => `<words>${piece}</words>`).join('')}</direction-type></direction>`

it.each([
  [['\uE520\uE520', ' con sordina'], { dynamic: 'pp', dynamicWords: 'con sordina' }],
  [['\uE52B con sordina'], { dynamic: 'pp', dynamicWords: 'con sordina' }],
  [['sempre \u{1D191}'], { dynamic: 'f', dynamicWords: 'sempre', dynamicWordsFirst: true }],
  [['\uE524\uE522'], { dynamic: 'sf' }],
  [['B\uE260 clarinet'], { text: 'B♭ clarinet' }],
  [['near the edge \uE4A0'], { text: 'near the edge' }],
])('reads the signs in the words %j', (pieces, marks) => {
  const read = scoreWith(words(...pieces)).notes[0]?.marks

  expect(read).toMatchObject(marks)
  expect(JSON.stringify(read)).not.toMatch(/[\uE000-\uF8FF]/)
  if (!('text' in marks)) expect(read?.text).toBeUndefined()
})

it('places a dynamic typed as text where a dynamic goes, not by the nudge of the text', () => {
  const nudged = words('\uE520').replace('<words>', '<words relative-x="5" relative-y="-29.71">')

  expect(scoreWith(nudged).notes[0]?.marks).toEqual({ dynamic: 'p' })
})

it.each([
  [['\uE048'], { coda: true }, undefined],
  [['\uE048', ' Coda'], { coda: true }, 'Coda'],
  [['\uE047'], { segno: true }, undefined],
  [['To Coda \u{1D10C}'], { toCoda: true }, undefined],
  [['D.S. \uE047 al Coda'], { jump: 'ds-coda' }, undefined],
])('reads the repeat signs in the words %j', (pieces, bar, text) => {
  const score = scoreWith(words(...pieces))

  expect(score.bars[0]).toMatchObject(bar)
  if (!('coda' in bar)) expect(score.bars[0]?.coda).toBeUndefined()
  if (!('segno' in bar)) expect(score.bars[0]?.segno).toBeUndefined()
  expect(score.notes[0]?.marks?.text).toBe(text)
})

it.each([
  [['Nu', '\uEA7B', 'i'], 'Nu‿i'],
  [['\u{1D18F}', '1.La'], 'p1.La'],
])('reads the signs in the syllable %j', (pieces, text) => {
  const lyric = `<lyric number="1"><syllabic>single</syllabic>${pieces.map((piece) => `<text>${piece}</text>`).join('')}</lyric>`

  expect(scoreWith('', lyric).notes[0]?.lyrics?.[0]?.text).toBe(text)
})

it('reads a coda sign in the staff text of a MuseScore file', () => {
  const xml = mscxToMusicXml(`<museScore version="4.20"><Score><Division>480</Division>
<Part id="1"><Staff id="1"/><trackName>Piano</trackName><Instrument id="piano"><longName>Piano</longName></Instrument></Part>
<Staff id="1"><Measure><voice><TimeSig><sigN>4</sigN><sigD>4</sigD></TimeSig>
<StaffText><text><sym>coda</sym> Coda</text></StaffText>
<Chord><durationType>whole</durationType><Note><pitch>72</pitch><tpc>14</tpc></Note></Chord></voice></Measure></Staff></Score></museScore>`)

  expect(readMusicXml(xml).bars[0]).toMatchObject({ coda: true })
})
