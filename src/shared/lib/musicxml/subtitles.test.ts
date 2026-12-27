import { describe, expect, it } from 'vitest'
import { musicXmlToMscx, mscxToMusicXml } from './mscx'
import { readMusicXml } from './read'

const file = (credits: string) => `<?xml version="1.0"?><score-partwise version="4.0">
  <work><work-title>Moonlight</work-title></work>
  <movement-title>Moonlight</movement-title>
  ${credits}
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
  <note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><type>whole</type></note></measure></part>
</score-partwise>`

const credit = (type: string, ...words: string[]) =>
  `<credit page="1"><credit-type>${type}</credit-type>${words.map((each) => `<credit-words>${each}</credit-words>`).join('')}</credit>`

describe('a score’s subtitle', () => {
  it('is read from the first page, on one line', () => {
    const read = readMusicXml(
      file(
        credit('title', 'Moonlight') +
          credit('subtitle', 'from “Evening Suite”\n', '3', 'rd', ' Movement'),
      ),
    )
    expect(read).toMatchObject({
      title: 'Moonlight',
      subtitle: 'from “Evening Suite” 3rd Movement',
    })
  })

  it.each(['Subtitle', 'Untertitel', 'Подзаголовок', 'Moonlight', ' '])(
    'is not taken from “%s”',
    (words) => {
      expect(readMusicXml(file(credit('subtitle', words)))).not.toHaveProperty('subtitle')
    },
  )

  it('goes to a MuseScore file and comes back', () => {
    const mscx = musicXmlToMscx(file(credit('subtitle', 'from “Evening Suite”')))
    expect(readMusicXml(mscxToMusicXml(mscx))).toMatchObject({
      title: 'Moonlight',
      subtitle: 'from “Evening Suite”',
    })
  })
})
