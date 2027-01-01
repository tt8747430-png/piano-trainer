import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { mscxToMusicXml, musicXmlToMscx } from './mscx'
import { readMusicXml } from './read'

const museScore = (voice: string, beside = '') =>
  `<museScore version="4.20"><Score><Division>480</Division><Part><Staff id="1"/><trackName>Piano</trackName></Part><Staff id="1"><Measure><voice>${voice}</voice></Measure>${beside}</Staff></Score></museScore>`
const imported = (voice: string, beside = '') =>
  readMusicXml(mscxToMusicXml(museScore(voice, beside)))

const note = (pitch: number, inside = '') =>
  `<Note>${inside}<pitch>${pitch}</pitch><tpc>14</tpc></Note>`
const chord = (type: string, inside = '', onNote = '') =>
  `<Chord><durationType>${type}</durationType>${inside}${note(72, onNote)}</Chord>`
const WHOLE = chord('whole')
const spanner = (type: string, to: string, inside = '') =>
  `<Spanner type="${type}">${inside}<${to}><location><fractions>${to === 'next' ? '' : '-'}1/2</fractions></location></${to}></Spanner>`

const fromXml = (music: string) =>
  `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes>${music}</measure></part></score-partwise>`
const half = (notations: string, inside = '', alter = '') =>
  `<note><pitch><step>C</step>${alter}<octave>5</octave></pitch><duration>2</duration>${inside}<voice>1</voice><type>half</type><notations>${notations}</notations></note>`
const throughMuseScore = (music: string) => {
  const written = fromXml(music)
  return {
    before: readMusicXml(written),
    after: readMusicXml(mscxToMusicXml(musicXmlToMscx(written))),
  }
}

describe('what a MuseScore file says in its own way', () => {
  const trill = (to: string) => spanner('Trill', to, '<Trill><subtype>trill</subtype></Trill>')

  it.each([
    ['before the note', trill('next') + chord('half') + trill('prev') + chord('half')],
    ['on the note', chord('half', trill('next')) + chord('half', trill('prev'))],
    [
      'beside its own sign',
      chord('half', `${trill('next')}<Ornament><subtype>ornamentTrill</subtype></Ornament>`) +
        chord('half', trill('prev')),
    ],
  ])('keeps the trill of a trill line written %s', (_, voice) => {
    const { notes, leftOut } = imported(voice)

    expect(notes.map(({ marks }) => marks?.ornament)).toEqual(['trill', undefined])
    expect(leftOut).toEqual({})
  })

  it('does not carry a trill line from a rest to the next note', () => {
    const { notes } = imported(
      `${trill('next')}<Rest><durationType>half</durationType></Rest>${trill('prev')}${chord('half')}`,
    )

    expect(notes.map(({ marks }) => marks?.ornament)).toEqual([undefined])
  })

  it('reads the chord symbol over a fret diagram, and counts the diagram', () => {
    const { chords, leftOut } = imported(
      `<FretDiagram><Harmony><root>14</root><name>m7</name></Harmony></FretDiagram>${WHOLE}`,
    )

    expect(chords.map(({ chord: symbol }) => symbol?.quality)).toEqual(['m7'])
    expect(leftOut).toEqual({ marks: 1 })
  })

  it('keeps the space between two styles of one text', () => {
    const { notes } = imported(
      `<StaffText><text><b>Dolce</b> <i>Trio</i></text></StaffText>${chord('whole', '<Lyrics><text><i>a</i> <b>b</b></text></Lyrics>')}`,
    )

    expect(notes[0]?.marks?.text).toBe('Dolce Trio')
    expect(notes[0]?.lyrics?.map((each) => each?.text)).toEqual(['a b'])
  })

  it.each([
    ['page', { systemStart: true, frameBreak: true }],
    ['line', { systemStart: true }],
  ])('starts what a %s break starts', (kind, starts) => {
    const { bars } = imported(
      `${WHOLE}</voice><LayoutBreak><subtype>${kind}</subtype></LayoutBreak></Measure><Measure><voice>${WHOLE}`,
    )

    expect(bars[1]).toEqual({ startTick: 4 * TICKS_PER_BEAT, ticks: 4 * TICKS_PER_BEAT, ...starts })
  })

  it.each([
    ['<lineType>2</lineType>', { dashed: true }],
    ['<lineType>1</lineType>', { dashed: true }],
    ['<up>up</up>', { side: 'above' }],
    ['<up>down</up><visible>0</visible>', { side: 'below', hidden: true }],
  ])('keeps the look of a slur: %s', (look, kept) => {
    const { spans } = imported(
      chord('half', spanner('Slur', 'next', `<Slur>${look}</Slur>`)) +
        chord('half', spanner('Slur', 'prev')),
    )

    expect(spans.map(({ span }) => span)).toEqual([
      { kind: 'slur', from: 0, to: 2 * TICKS_PER_BEAT, ...kept },
    ])
  })

  it('keeps the look of a tie', () => {
    const { notes } = imported(
      chord('half', '', spanner('Tie', 'next', '<Tie><up>down</up><lineType>2</lineType></Tie>')) +
        chord('half', '', spanner('Tie', 'prev')),
    )

    expect(notes.map(({ marks }) => marks)).toEqual([{ tieSide: 'below', tieDashed: true }])
  })

  it('reads a chord with no visible head as one without heads', () => {
    const unseen = '<visible>0</visible>'
    const both = `<Chord><durationType>whole</durationType>${note(72, unseen)}${note(76, unseen)}</Chord>`

    expect(imported(both).notes.map(({ marks }) => marks)).toEqual([
      { noHead: true },
      { noHead: true },
    ])
    expect(
      imported(both.replace('<Note>', '<Stem><visible>0</visible></Stem><Note>')).notes[0]?.marks,
    ).toEqual({ noHead: true, noStem: true })
    expect(imported(both.replace(unseen, '')).notes.map(({ marks }) => marks?.noHead)).toEqual([
      undefined,
      undefined,
    ])
  })
})

describe('what it leaves out of a MuseScore file', () => {
  const grace = (inside: string, onNote = '') =>
    `<Chord><acciaccatura/><durationType>eighth</durationType>${inside}${note(74, onNote)}</Chord>${WHOLE}`
  const articulation = (subtype: string) =>
    `<Articulation><subtype>${subtype}</subtype></Articulation>`
  const frame = (kind: string, style: string, words: string) =>
    `<${kind}><Text><style>${style}</style><text>${words}</text></Text></${kind}>`

  it.each([
    ['nothing of a plain note', WHOLE, '', {}],
    ['a grace note’s staccato', grace(articulation('articStaccatoAbove')), '', { marks: 1 }],
    [
      'a grace note’s fingering',
      grace('', '<Fingering><text>2</text></Fingering>'),
      '',
      { marks: 1 },
    ],
    [
      'a snap pizzicato',
      chord('whole', articulation('pluckedSnapPizzicatoAbove')),
      '',
      { marks: 1 },
    ],
    ['a soft accent', chord('whole', articulation('articSoftAccentAbove')), '', { marks: 1 }],
    ['none of an accent it knows', chord('whole', articulation('articAccentAbove')), '', {}],
    [
      'none of a turn kept as an articulation',
      chord('whole', articulation('ornamentTurn')),
      '',
      {},
    ],
    [
      'an ornament it does not know',
      chord('whole', '<Ornament><subtype>ornamentZigZagLineNoRightEnd</subtype></Ornament>'),
      '',
      { marks: 1 },
    ],
    [
      'a range before the notes',
      `<Ambitus><topPitch>72</topPitch></Ambitus>${WHOLE}`,
      '',
      { marks: 1 },
    ],
    ['sticking', `<Sticking><text>R</text></Sticking>${WHOLE}`, '', { marks: 1 }],
    ['a symbol', `<Symbol><name>guitarVibratoStroke</name></Symbol>${WHOLE}`, '', { marks: 1 }],
    [
      'a palm mute, once for its two ends',
      spanner('PalmMute', 'next') + chord('half') + spanner('PalmMute', 'prev') + chord('half'),
      '',
      { marks: 1 },
    ],
    ['verses under the score', WHOLE, frame('TBox', 'frame', '2. And again'), { words: 1 }],
    ['words in a later frame', WHOLE, frame('VBox', 'frame', 'Coda verse'), { words: 1 }],
    ['none of the title', WHOLE, frame('VBox', 'title', 'Song'), {}],
    ['none of an empty frame', WHOLE, frame('VBox', 'frame', ''), {}],
  ])('counts %s', (_, voice, beside, leftOut) => {
    expect(imported(voice, beside).leftOut).toEqual(leftOut)
  })
})

describe('what goes to MuseScore and back', () => {
  const STOP = '<slur type="stop" number="1"/>'
  const tied = (attrs: string) =>
    half(`<tied type="start" ${attrs}/>`, '<tie type="start"/>') +
    half('<tied type="stop"/>', '<tie type="stop"/>')
  const alter = (by: number) => half('', '', `<alter>${by}</alter>`).repeat(2)

  it.each([
    ['a dashed slur', half('<slur type="start" number="1" line-type="dashed"/>') + half(STOP)],
    ['a slur below', half('<slur type="start" number="1" placement="below"/>') + half(STOP)],
    ['a hidden slur', half('<slur type="start" number="1" color="#00000000"/>') + half(STOP)],
    ['a dashed tie above', tied('line-type="dashed" orientation="over"')],
    ['a tie below', tied('orientation="under"')],
    [
      'a note without a head',
      half('').replace('<notations>', '<notehead>none</notehead><notations>').repeat(2),
    ],
    ['a sharp raised by a quarter tone', alter(1.5)],
    ['a flat lowered by a quarter tone', alter(-1.5)],
    ['a quarter tone', alter(0.5)],
  ])('keeps %s', (_, music) => {
    const { before, after } = throughMuseScore(music)

    expect(after.notes).toEqual(before.notes)
    expect(after.spans).toEqual(before.spans)
  })

  it.each(['new-page', 'new-system'])('keeps a %s', (start) => {
    const bar = half('').repeat(2)
    const { before, after } = throughMuseScore(
      `${bar}</measure><measure number="2"><print ${start}="yes"/>${bar}`,
    )

    expect(after.bars).toEqual(before.bars)
  })
})
