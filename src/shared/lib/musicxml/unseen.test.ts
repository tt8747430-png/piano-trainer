import { expect, it } from 'vitest'
import { mscxToMusicXml, musicXmlToMscx } from './mscx'
import { readMusicXml } from './read'

const scoreOf = (music: string) =>
  `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes>${music}</measure></part></score-partwise>`
const note = (attrs = '', notations = '') =>
  `<note${attrs}><pitch><step>C</step><octave>5</octave></pitch><duration>2</duration><voice>1</voice><type>half</type>${notations && `<notations>${notations}</notations>`}</note>`
const direction = (mark: string) =>
  `<direction><direction-type>${mark}</direction-type></direction>`

const UNSEEN = ['print-object="no"', 'color="#00000000"']
const marked = (mark: (unseen: string) => string) =>
  UNSEEN.map((unseen) => mark(unseen) + note() + note())
const spanned = (name: string, id = '') =>
  UNSEEN.map(
    (unseen) =>
      note('', `<${name} type="start" number="1" ${id} ${unseen}/>`) +
      note('', `<${name} type="stop" number="1" ${id}/>`),
  )
const hiddenIn = (xml: string) => {
  const { notes, spans } = readMusicXml(xml)
  return [
    ...notes.flatMap(({ marks }) => marks?.hidden ?? []),
    ...spans.flatMap(({ span }) => ('hidden' in span && span.hidden ? [span.kind] : [])),
  ]
}

it.each([
  ['words', marked((unseen) => direction(`<words ${unseen}>near the bridge</words>`)), ['text']],
  ['a dynamic', marked((unseen) => direction(`<dynamics ${unseen}><p/></dynamics>`)), ['dynamic']],
  [
    'a hairpin',
    UNSEEN.map(
      (unseen) =>
        direction(`<wedge type="crescendo" ${unseen}/>`) +
        note() +
        direction('<wedge type="stop"/>') +
        note(),
    ),
    ['hairpin'],
  ],
  ['a slur', spanned('slur'), ['slur']],
])(
  'reads %s hidden by its colour as by print-object, and keeps it through MuseScore',
  (_, ways, hidden) => {
    for (const music of ways) {
      const xml = scoreOf(music)
      expect(hiddenIn(xml)).toEqual(hidden)
      expect(hiddenIn(mscxToMusicXml(musicXmlToMscx(xml)))).toEqual(hidden)
    }
  },
)

it('reads a line between notes hidden by its colour', () => {
  for (const music of spanned('slide', 'id="note-line-solid-1"'))
    expect(hiddenIn(scoreOf(music))).toEqual(['noteLine'])
})

it('takes a transparent note colour for no colour', () => {
  const xml = scoreOf(note(' color="#00000000"') + note())

  expect(readMusicXml(xml).notes[0]?.marks).toBeUndefined()
  expect(musicXmlToMscx(xml)).not.toContain('<color')
})
