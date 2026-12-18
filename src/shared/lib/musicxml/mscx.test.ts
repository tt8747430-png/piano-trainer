import { describe, expect, it } from 'vitest'
import { isMscx, musicXmlToMscx, mscxToMusicXml } from './mscx'
import { readMusicXml } from './read'

const MUSESCORE_3 = `<?xml version="1.0" encoding="UTF-8"?>
<museScore version="3.02">
  <Score>
    <Division>480</Division>
    <metaTag name="workTitle"></metaTag>
    <metaTag name="composer">J. Composer</metaTag>
    <metaTag name="arranger">A. Arranger</metaTag>
    <Part>
      <Staff id="1"><StaffType group="pitched"><name>stdNormal</name></StaffType></Staff>
      <Staff id="2"><StaffType group="pitched"><name>stdNormal</name></StaffType><defaultClef>F</defaultClef></Staff>
      <trackName>Piano</trackName>
      <Instrument><longName>Piano</longName><clef staff="2">F</clef></Instrument>
    </Part>
    <Staff id="1">
      <VBox>
        <height>10</height>
        <Text><style>Title</style><text><b>Little</b> Song</text></Text>
        <Text><style>Lyricist</style><text>W. Poet</text></Text>
      </VBox>
      <Measure len="1/4">
        <voice>
          <KeySig><accidental>1</accidental></KeySig>
          <TimeSig><subtype>1</subtype><sigN>4</sigN><sigD>4</sigD></TimeSig>
          <Tempo><tempo>2</tempo><text><sym>metNoteQuarterUp</sym> = 120</text></Tempo>
          <Dynamic><subtype>mp</subtype></Dynamic>
          <Chord>
            <durationType>quarter</durationType>
            <Lyrics><syllabic>begin</syllabic><text>Hal</text></Lyrics>
            <Note><pitch>67</pitch><tpc>15</tpc></Note>
          </Chord>
        </voice>
      </Measure>
      <Measure>
        <startRepeat/>
        <voice>
          <Harmony><root>15</root><name>7</name></Harmony>
          <Chord>
            <durationType>half</durationType>
            <Lyrics><syllabic>end</syllabic><ticks_f>1/2</ticks_f><text>le</text></Lyrics>
            <Note><Tie/><pitch>71</pitch><tpc>19</tpc></Note>
          </Chord>
          <Tuplet><normalNotes>2</normalNotes><actualNotes>3</actualNotes><baseNote>eighth</baseNote></Tuplet>
          <Chord><durationType>eighth</durationType><Note><endSpanner/><pitch>71</pitch><tpc>19</tpc></Note></Chord>
          <Chord><acciaccatura/><durationType>eighth</durationType><Note><pitch>74</pitch><tpc>16</tpc></Note></Chord>
          <Chord><durationType>eighth</durationType><Articulation><subtype>articStaccatoAbove</subtype></Articulation><Note><pitch>72</pitch><tpc>14</tpc></Note></Chord>
          <Chord><durationType>eighth</durationType><Note><Fingering><text>3</text></Fingering><pitch>74</pitch><tpc>16</tpc></Note></Chord>
          <endTuplet/>
        </voice>
        <endRepeat>2</endRepeat>
      </Measure>
      <Measure>
        <voice>
          <StaffText><text>dolce</text></StaffText>
          <Fermata><subtype>fermataAbove</subtype></Fermata>
          <Chord><durationType>whole</durationType><Note><pitch>79</pitch><tpc>15</tpc></Note></Chord>
          <BarLine><subtype>end</subtype></BarLine>
        </voice>
      </Measure>
    </Staff>
    <Staff id="2">
      <Measure len="1/4">
        <voice><Rest><durationType>quarter</durationType></Rest></voice>
      </Measure>
      <Measure>
        <voice>
          <Chord><durationType>half</durationType><Note><pitch>43</pitch><tpc>15</tpc></Note><Note><pitch>50</pitch><tpc>16</tpc></Note></Chord>
          <Chord><durationType>half</durationType><Note><pitch>43</pitch><tpc>15</tpc></Note></Chord>
        </voice>
        <voice>
          <location><fractions>1/2</fractions></location>
          <Chord><durationType>half</durationType><Note><pitch>38</pitch><tpc>16</tpc></Note></Chord>
        </voice>
      </Measure>
      <Measure>
        <voice><Rest><durationType>measure</durationType><duration>4/4</duration></Rest></voice>
      </Measure>
    </Staff>
  </Score>
</museScore>
`

const QUARTER = 10_080
const read = () => readMusicXml(mscxToMusicXml(MUSESCORE_3))
const staffNotes = (staff: number) =>
  read()
    .notes.filter((note) => note.staff === staff)
    .map((note) => [note.midi, note.startTick, note.durationTicks])

describe('isMscx', () => {
  it('recognises a MuseScore score', () => {
    expect(isMscx(MUSESCORE_3)).toBe(true)
  })

  it('does not take MusicXML for a MuseScore score', () => {
    expect(isMscx('<?xml version="1.0"?><score-partwise/>')).toBe(false)
  })
})

describe('mscxToMusicXml', () => {
  it('takes the title from the title frame and the credits from the score’s tags', () => {
    const score = read()

    expect([score.title, score.composer, score.lyricist, score.arranger]).toEqual([
      'Little Song',
      'J. Composer',
      'W. Poet',
      'A. Arranger',
    ])
  })

  it('reads the key, common time, the tempo and a one-beat pickup', () => {
    const score = read()

    expect(score.key).toMatchObject({ tonic: { letter: 'G', accidental: 0 } })
    expect(score.timeSymbol).toBe(true)
    expect(score.tempo).toBe(120)
    expect(score.bars.map((bar) => bar.ticks)).toEqual([QUARTER, 4 * QUARTER, 4 * QUARTER])
  })

  it('joins a tie into one sound and times a triplet and the notes after a grace note', () => {
    expect(staffNotes(0)).toEqual([
      [67, 0, QUARTER],
      [71, QUARTER, 2 * QUARTER + QUARTER / 3],
      [72, 3 * QUARTER + QUARTER / 3, QUARTER / 3],
      [74, 3 * QUARTER + (2 * QUARTER) / 3, QUARTER / 3],
      [79, 5 * QUARTER, 4 * QUARTER],
    ])
  })

  it('keeps a chord and a second voice on the bass staff', () => {
    expect(staffNotes(1)).toEqual([
      [43, QUARTER, 2 * QUARTER],
      [50, QUARTER, 2 * QUARTER],
      [38, 3 * QUARTER, 2 * QUARTER],
      [43, 3 * QUARTER, 2 * QUARTER],
    ])
    expect(read().staves.map((staff) => staff.clef)).toEqual(['treble', 'bass'])
  })

  it('keeps the words, including a syllable held over a note', () => {
    const words = read()
      .notes.filter((note) => note.staff === 0)
      .map((note) => note.lyrics?.[0]?.text)

    expect(words.slice(0, 2)).toEqual(['Hal', 'le'])
  })

  it('keeps a grace note on the note it leads into', () => {
    const notes = read().notes.filter((note) => note.staff === 0)

    expect(notes[2]?.marks?.grace?.map((grace) => grace.midi)).toEqual([74])
  })

  it('keeps the dynamic, a staccato, a fingering, a fermata and staff text', () => {
    const notes = read().notes.filter((note) => note.staff === 0)

    expect(notes[0]?.marks?.dynamic).toBe('mp')
    expect(notes[2]?.marks?.articulations).toEqual(['staccato'])
    expect(notes[3]?.finger).toBe(3)
    expect(notes[4]?.marks).toMatchObject({ articulations: ['fermata'], expression: 'dolce' })
  })

  it('keeps a chord symbol', () => {
    expect(read().chords[0]?.chord).toMatchObject({ root: { letter: 'G' }, quality: 'd7' })
  })

  it('keeps the repeat and the final bar line', () => {
    const bars = read().bars

    expect(bars[1]?.repeatStart).toBe(true)
    expect(bars[2]?.barline).toBe('final')
  })
})

const quarter = (step: string, notations = '') =>
  `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>1</duration><voice>1</voice><type>quarter</type>${notations}</note>`
const above = (mark: string) =>
  `<direction placement="above"><direction-type>${mark}</direction-type></direction>`
const below = (mark: string) =>
  `<direction placement="below"><direction-type>${mark}</direction-type></direction>`

const EVERY_LINE_AND_SIGN = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>
      ${above('<segno/>')}${above('<wedge type="crescendo"/>')}${below('<pedal type="start" line="yes"/>')}
      ${quarter('C', '<notations><slur type="start" number="1"/></notations>')}${quarter('D')}
      ${quarter('E', '<notations><slur type="stop" number="1"/></notations>')}${above('<wedge type="stop"/>')}${quarter('F')}
    </measure>
    <measure number="2">
      ${above('<octave-shift type="down" size="8"/>')}${quarter('G')}${quarter('A')}${quarter('G')}${quarter('F')}
      ${above('<octave-shift type="stop" size="8"/>')}${below('<pedal type="stop" line="yes"/>')}
    </measure>
    <measure number="3">
      <barline location="left"><ending number="1" type="start"/></barline>
      ${quarter('E')}${quarter('D')}${quarter('C')}${quarter('D')}
      <barline location="right"><bar-style>light-heavy</bar-style><ending number="1" type="stop"/><repeat direction="backward"/></barline>
    </measure>
    <measure number="4">
      <barline location="left"><ending number="2" type="start"/></barline>
      ${above('<coda/>')}${quarter('C')}${quarter('C')}${quarter('C')}${quarter('C')}
      <barline location="right"><bar-style>light-heavy</bar-style><ending number="2" type="discontinue"/></barline>
    </measure>
  </part>
</score-partwise>`

const throughMuseScore = (musicXml: string) => ({
  first: readMusicXml(musicXml),
  again: readMusicXml(mscxToMusicXml(musicXmlToMscx(musicXml))),
})

describe('musicXmlToMscx', () => {
  it('writes a score that reads back as the same notes, marks, words, bars and pedal', () => {
    const { first, again } = throughMuseScore(mscxToMusicXml(MUSESCORE_3))

    expect(again.notes).toEqual(first.notes)
    expect(again.bars).toEqual(first.bars)
    expect(again.pedal).toEqual(first.pedal)
  })

  it('writes a score whose chord symbols, staves and credits read back unchanged', () => {
    const { first, again } = throughMuseScore(mscxToMusicXml(MUSESCORE_3))

    expect(again.chords).toEqual(first.chords)
    expect(again.staves.map((staff) => staff.clef)).toEqual(['treble', 'bass'])
    expect([again.title, again.composer, again.lyricist, again.arranger]).toEqual([
      first.title,
      first.composer,
      first.lyricist,
      first.arranger,
    ])
  })

  it('carries a slur, a hairpin, an octave line and the pedal through MuseScore', () => {
    const { first, again } = throughMuseScore(EVERY_LINE_AND_SIGN)

    expect(first.spans.map(({ span }) => span.kind)).toEqual(['hairpin', 'slur'])
    expect(again.spans).toEqual(first.spans)
    expect(first.notes.slice(0, 8).map((note) => Object.keys(note.marks ?? {}).sort())).toEqual([
      [],
      [],
      [],
      [],
      ['octave'],
      ['octave'],
      ['octave'],
      ['octave'],
    ])
    expect(first.pedal.map((event) => event.kind)).toEqual(['down', 'up'])
    expect(again.notes).toEqual(first.notes)
    expect(again.pedal).toEqual(first.pedal)
  })

  it('carries a segno, first and second endings, a repeat and a coda through MuseScore', () => {
    const { first, again } = throughMuseScore(EVERY_LINE_AND_SIGN)

    expect(first.bars.map(({ startTick: _, ticks: __, ...marks }) => marks)).toEqual([
      { segno: true },
      {},
      { ending: 1, barline: 'repeat' },
      { ending: 2, barline: 'final', coda: true },
    ])
    expect(again.bars).toEqual(first.bars)
  })
})

const quarterChord = (pitch: number) =>
  `<Chord><durationType>quarter</durationType><Note><pitch>${pitch}</pitch></Note></Chord>`

const HAIRPIN_OVER_THE_BAR_LINE = `<?xml version="1.0" encoding="UTF-8"?>
<museScore version="4.40">
  <Score>
    <Division>480</Division>
    <Part><Staff id="1"/><trackName>Piano</trackName><Instrument><longName>Piano</longName></Instrument></Part>
    <Staff id="1">
      <Measure>
        <voice>
          <TimeSig><sigN>4</sigN><sigD>4</sigD></TimeSig>
          ${[60, 62, 64, 65].map(quarterChord).join('')}
          <location><fractions>-1/960</fractions><timeTick>1</timeTick></location>
          <Spanner type="HairPin"><prev><location><fractions>-959/960</fractions></location></prev></Spanner>
        </voice>
      </Measure>
      <Measure>
        <voice>
          <Spanner type="HairPin"><HairPin><subtype>1</subtype></HairPin><next><location><fractions>959/960</fractions></location></next></Spanner>
          ${[67, 65, 64, 62].map(quarterChord).join('')}
        </voice>
      </Measure>
    </Staff>
  </Score>
</museScore>`

describe('a hairpin anchored on a time tick', () => {
  it('leaves the bar its own length and the notes after it in time', () => {
    const music = readMusicXml(mscxToMusicXml(HAIRPIN_OVER_THE_BAR_LINE))
    expect(music.notes.map((note) => note.startTick)).toEqual(
      [0, 1, 2, 3, 4, 5, 6, 7].map((beat) => beat * QUARTER),
    )
  })
})
