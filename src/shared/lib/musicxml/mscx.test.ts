import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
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

const museScore = (voice: string) =>
  `<museScore version="4.20"><Score><Division>480</Division><Part id="1"><Staff id="1"/><trackName>Piano</trackName></Part><Staff id="1"><Measure><voice><TimeSig><sigN>4</sigN><sigD>4</sigD></TimeSig>${voice}</voice></Measure></Staff></Score></museScore>`
const inMuseScore = (voice: string) => readMusicXml(mscxToMusicXml(museScore(voice)))
const WHOLE =
  '<Chord><durationType>whole</durationType><Note><pitch>79</pitch><tpc>15</tpc></Note></Chord>'

describe('the words and speed of a MuseScore tempo', () => {
  it('reads the words before the metronome mark', () => {
    const score = inMuseScore(
      `<Tempo><tempo>1</tempo><followText>1</followText><text><b>Larghetto </b><sym>metNoteQuarterUp</sym> = 60</text></Tempo>${WHOLE}`,
    )
    expect([score.tempo, score.tempoText, score.tempoLook]).toEqual([60, 'Larghetto', undefined])
  })

  it('reads words alone as words, not as a metronome mark', () => {
    const score = inMuseScore(
      `<Tempo><tempo>0.875</tempo><italic>1</italic><text>Comodo</text></Tempo>${WHOLE}`,
    )
    expect([score.tempo, score.tempoText, score.tempoLook]).toEqual([52.5, 'Comodo', 'words'])
  })

  it('writes the words and the metronome mark together, and reads them back', () => {
    const mark = (words: string, metronome: string, sound: number) =>
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes><direction placement="above"><direction-type><words font-weight="bold">${words}</words></direction-type>${metronome}<sound tempo="${sound}"/></direction>${quarter('C').repeat(4)}</measure></part></score-partwise>`
    const both = throughMuseScore(
      mark(
        'Allegro moderato',
        '<direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>152</per-minute></metronome></direction-type>',
        152,
      ),
    )
    expect([both.again.tempo, both.again.tempoText]).toEqual([152, 'Allegro moderato'])
    expect(both.again.notes).toEqual(both.first.notes)
    const alone = throughMuseScore(mark('Tempo di Valse', '', 180))
    expect([alone.again.tempo, alone.again.tempoText, alone.again.tempoLook]).toEqual([
      180,
      'Tempo di Valse',
      'words',
    ])
  })
})

describe('beams set by hand in MuseScore', () => {
  it('reads each one, and leaves the others to the rules', () => {
    const eighth = (mode: string) =>
      `<Chord>${mode && `<BeamMode>${mode}</BeamMode>`}<durationType>eighth</durationType><Note><pitch>72</pitch><tpc>14</tpc></Note></Chord>`
    const modes = ['', 'begin', 'mid', 'no', '', 'end', 'auto', '']
    expect(inMuseScore(modes.map(eighth).join('')).notes.map((n) => n.marks?.beam)).toEqual([
      undefined,
      'start',
      'join',
      'break',
      undefined,
      'join',
      undefined,
      undefined,
    ])
  })
})

const chordOf = (type: string, inside = '', onNote = '') =>
  `<Chord><durationType>${type}</durationType>${inside}<Note>${onNote}<pitch>72</pitch><tpc>14</tpc></Note></Chord>`

describe('the signs MuseScore keeps beside its notes', () => {
  it.each([
    ['<subtype>breathMarkComma</subtype>', 'breath'],
    ['<symbol>breathMarkTick</symbol>', 'breath-tick'],
    ['<symbol>caesura</symbol>', 'caesura'],
    ['<symbol>caesuraShort</symbol>', 'caesura-short'],
  ])('puts the breath %s on the note before it', (sign, articulation) => {
    const { notes } = inMuseScore(`${chordOf('half')}<Breath>${sign}</Breath>${chordOf('half')}`)
    expect(notes.map((n) => n.marks?.articulations)).toEqual([[articulation], undefined])
  })

  it.each([
    ['articTenutoStaccatoBelow', ['portato']],
    ['articAccentStaccatoAbove', ['accent', 'staccato']],
    ['articStaccatissimoWedgeAbove', ['staccatissimo']],
    ['stringsUpBow', ['upbow']],
  ])('reads %s as %j', (subtype, articulations) => {
    const { notes } = inMuseScore(
      chordOf('whole', `<Articulation><subtype>${subtype}</subtype></Articulation>`),
    )
    expect(notes[0]?.marks?.articulations).toEqual(articulations)
  })

  it('reads a short fermata and a tie left ringing', () => {
    const { notes } = inMuseScore(
      `<Fermata><subtype>fermataShortBelow</subtype></Fermata>${chordOf('whole', '', '<LaissezVib/>')}`,
    )
    expect(notes[0]?.marks).toMatchObject({
      articulations: ['fermata-short'],
      laissezVibrer: true,
    })
  })

  const line = (type: string, inside: string) =>
    `<Spanner type="${type}"><${type}>${inside}</${type}><next><location><fractions>1/2</fractions></location></next></Spanner>${chordOf('half')}<Spanner type="${type}"><prev><location><fractions>-1/2</fractions></location></prev></Spanner>${chordOf('half')}`

  it.each([
    ['TextLine', '<beginText>rit.</beginText>'],
    ['GradualTempoChange', '<tempoChangeType>ritardando</tempoChangeType>'],
  ])('reads the words of a %s', (type, inside) => {
    expect(inMuseScore(line(type, inside)).notes[0]?.marks?.expression).toBe('rit')
  })

  it.each([
    ['2', 'cresc'],
    ['3', 'dim'],
  ])('reads a hairpin of kind %s as the word %s as long as its line', (subtype, form) => {
    const { spans } = inMuseScore(line('HairPin', `<subtype>${subtype}</subtype>`))
    expect(spans.map(({ span }) => span)).toEqual([
      expect.objectContaining({ form, words: true, from: 0, to: 2 * QUARTER }),
    ])
  })

  const NEXT_BAR = '</voice></Measure><Measure><voice>'

  it('reads a slur over a barline that is measured in note values alone', () => {
    const { spans } = inMuseScore(
      `<Chord><durationType>whole</durationType><Spanner type="Slur"><Slur/><next><location><fractions>1/1</fractions></location></next></Spanner><Note><pitch>72</pitch><tpc>14</tpc></Note></Chord>${NEXT_BAR}<Chord><durationType>whole</durationType><Spanner type="Slur"><prev><location><fractions>-1/1</fractions></location></prev></Spanner><Note><pitch>74</pitch><tpc>16</tpc></Note></Chord>`,
    )
    expect(spans.map(({ span }) => span.kind)).toEqual(['slur'])
  })

  it('ends an octave line over a barline where the file ends it', () => {
    const { notes } = inMuseScore(
      `<Spanner type="Ottava"><Ottava><subtype>8va</subtype></Ottava><next><location><fractions>3/2</fractions></location></next></Spanner>${chordOf('whole')}${NEXT_BAR}${chordOf('half')}<Spanner type="Ottava"><prev><location><fractions>-3/2</fractions></location></prev></Spanner>${chordOf('half')}`,
    )
    expect(notes.map((n) => n.midi)).toEqual([84, 84, 72])
  })

  it('reads the chord symbols MuseScore writes from version 4.6 on', () => {
    const { chords } = inMuseScore(
      `<Harmony><harmonyInfo><name>m7</name><root>17</root><bass>18</bass></harmonyInfo></Harmony>${chordOf('whole')}`,
    )
    expect(chords.map(({ chord }) => chord)).toEqual([
      {
        root: { letter: 'A', accidental: 0 },
        quality: 'm7',
        bass: { letter: 'E', accidental: 0 },
      },
    ])
  })

  it('takes a time signature after a bar’s last note for the next bar’s', () => {
    const { bars } = inMuseScore(
      `${chordOf('whole')}<TimeSig><sigN>2</sigN><sigD>4</sigD></TimeSig>${NEXT_BAR}${chordOf('half')}`,
    )
    expect(bars.map(({ meter, ticks }) => [meter, ticks])).toEqual([
      [undefined, 4 * QUARTER],
      ['2/4', 2 * QUARTER],
    ])
  })

  it('reads a chord moved to the staff below on that staff', () => {
    const score = readMusicXml(
      mscxToMusicXml(
        `<museScore version="4.20"><Score><Division>480</Division><Part id="1"><Staff id="1"/><Staff id="2"/><trackName>Piano</trackName></Part><Staff id="1"><Measure><voice><Chord><staffMove>1</staffMove><durationType>whole</durationType><Note><pitch>48</pitch><tpc>14</tpc></Note></Chord></voice></Measure></Staff><Staff id="2"><Measure><voice><Rest><durationType>measure</durationType><duration>4/4</duration></Rest></voice></Measure></Staff></Score></museScore>`,
      ),
    )
    expect(score.notes.map(({ staff }) => staff)).toEqual([1])
  })

  it('writes a tuplet back with the notes and the unit the file gives it', () => {
    const group = (inside: string) =>
      `<Tuplet><normalNotes>2</normalNotes><actualNotes>3</actualNotes><baseNote>quarter</baseNote></Tuplet>${inside}<endTuplet/>`
    const mscx = musicXmlToMscx(
      mscxToMusicXml(
        museScore(
          `${group(`<Rest><durationType>half</durationType></Rest>${chordOf('eighth')}${chordOf('quarter')}${chordOf('quarter')}`)}<Rest><durationType>quarter</durationType></Rest>`,
        ),
      ),
    )
    expect(mscx.match(/<baseNote>\w+|<durationType>\w+|<endTuplet/g)).toEqual([
      '<baseNote>quarter',
      '<durationType>half',
      '<durationType>eighth',
      '<durationType>quarter',
      '<durationType>quarter',
      '<endTuplet',
      '<durationType>quarter',
    ])
  })

  it('keeps a triplet of dotted notes', () => {
    const mscx = musicXmlToMscx(
      mscxToMusicXml(
        museScore(
          `<Tuplet><normalNotes>2</normalNotes><actualNotes>3</actualNotes><baseNote>eighth</baseNote><baseDots>1</baseDots></Tuplet>${chordOf('quarter')}${chordOf('quarter')}${chordOf('16th')}<endTuplet/><Rest><dots>1</dots><durationType>quarter</durationType></Rest><Rest><durationType>quarter</durationType></Rest>`,
        ),
      ),
    )
    expect(mscx).toContain('<baseNote>eighth</baseNote><baseDots>1</baseDots>')
  })

  it('counts the bars of a multi-bar rest once', () => {
    const rest = '<Rest><durationType>measure</durationType><duration>4/4</duration></Rest>'
    const { bars } = inMuseScore(
      `${rest}</voice></Measure><Measure len="8/4"><multiMeasureRest>2</multiMeasureRest><voice><Rest><durationType>measure</durationType><duration>8/4</duration></Rest>${NEXT_BAR}${rest}${NEXT_BAR}${chordOf('whole')}`,
    )
    expect(bars.map(({ ticks, multiRest }) => [ticks, multiRest])).toEqual([
      [4 * QUARTER, 2],
      [4 * QUARTER, undefined],
      [4 * QUARTER, undefined],
    ])
  })

  it('keeps words over a hidden rest where they stand', () => {
    const { notes, rests } = inMuseScore(
      `<StaffText><text>Andantino</text></StaffText><Rest><visible>0</visible><durationType>half</durationType></Rest>${chordOf('half')}`,
    )
    expect(notes[0]?.marks?.text).toBeUndefined()
    expect(rests[0]?.marks).toEqual({ text: 'Andantino', hidden: ['rest'] })
  })

  it('reads a playing technique’s words', () => {
    const { notes } = inMuseScore(
      `<PlayTechAnnotation><playTechType>tremolo</playTechType><text>div.</text></PlayTechAnnotation>${chordOf('whole')}`,
    )
    expect(notes[0]?.marks?.expression).toBe('div')
  })

  it('sounds a note under an 8va line an octave above where it stands', () => {
    const { notes } = inMuseScore(line('Ottava', '<subtype>8va</subtype>'))
    expect(notes.map((n) => n.midi)).toEqual([84, 72])
  })

  it('stands a note under an 8va line an octave below its sound', () => {
    const half = (octave: number) =>
      `<note><pitch><step>C</step><octave>${octave}</octave></pitch><duration>2</duration><voice>1</voice><type>half</type></note>`
    const mscx = musicXmlToMscx(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${above('<octave-shift type="down" size="8"/>')}${half(6)}${above('<octave-shift type="stop" size="8"/>')}${half(5)}</measure></part></score-partwise>`,
    )
    expect([...mscx.matchAll(/<pitch>(\d+)</g)].map(([, pitch]) => Number(pitch))).toEqual([72, 72])
  })

  it('writes them back as they were', () => {
    const notations = (inside: string) => `<notations>${inside}</notations>`
    const half = (step: string, inside: string) =>
      `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>2</duration><voice>1</voice><type>half</type>${inside && notations(inside)}</note>`
    const { first, again } = throughMuseScore(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes><direction placement="below"><direction-type><words>cresc.</words></direction-type><direction-type><dashes type="start" number="1"/></direction-type></direction>${half('C', '<articulations><breath-mark>tick</breath-mark><detached-legato/></articulations><technical><down-bow/></technical>')}<direction placement="below"><direction-type><dashes type="stop" number="1"/></direction-type></direction>${half('D', '<tied type="let-ring"/><articulations><caesura>thick</caesura></articulations><fermata>square</fermata>')}</measure></part></score-partwise>`,
    )
    expect(first.spans).toHaveLength(1)
    expect(again.spans).toEqual(first.spans)
    expect(again.notes.map(({ marks }) => new Set(marks?.articulations))).toEqual(
      first.notes.map(({ marks }) => new Set(marks?.articulations)),
    )
    expect(again.notes[1]?.marks?.laissezVibrer).toBe(true)
  })
})

describe('text, fermatas and slurs through MuseScore', () => {
  it('reads an expression as italic below the staff and a staff text’s own placement', () => {
    const marks = (xml: string) => inMuseScore(xml + WHOLE).notes[0]?.marks
    expect(marks('<Expression><text>like a bell</text></Expression>')).toMatchObject({
      text: 'like a bell',
      textBelow: true,
      textRuns: [{ style: 'character.italic' }],
    })
    expect(marks('<StaffText><text>like a bell</text></StaffText>')).toEqual({
      text: 'like a bell',
    })
  })

  it('keeps italic words below the staff, a hidden dynamic and a fermata on the bar line', () => {
    const { first, again } = throughMuseScore(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${below('<words font-style="italic">like a bell</words>')}${quarter('C')}${below('<dynamics print-object="no"><p/></dynamics>')}${quarter('D').repeat(3)}<barline location="right"><bar-style>light-heavy</bar-style><fermata type="upright"/></barline></measure></part></score-partwise>`,
    )
    expect(first.notes[0]?.marks).toMatchObject({ textBelow: true })
    expect(first.notes[1]?.marks).toMatchObject({ hidden: ['dynamic'] })
    expect(first.bars[0]?.barFermata).toBe(true)
    expect(again.notes).toEqual(first.notes)
    expect(again.bars).toEqual(first.bars)
  })

  it('keeps nested slurs and a slur that ends in another voice', () => {
    const slurred = (step: string, voice: number, slurs: string) =>
      `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>1</duration><voice>${voice}</voice><type>quarter</type>${slurs ? `<notations>${slurs}</notations>` : ''}</note>`
    const { first, again } = throughMuseScore(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${slurred('G', 1, '<slur type="start" number="1"/>')}${slurred('A', 1, '<slur type="start" number="2"/>')}${slurred('B', 1, '<slur type="stop" number="2"/>')}${slurred('G', 1, '<slur type="stop" number="1"/><slur type="stop" number="3"/>')}<backup><duration>4</duration></backup>${slurred('C', 2, '<slur type="start" number="3"/>')}${slurred('D', 2, '')}</measure></part></score-partwise>`,
    )
    expect(first.spans).toHaveLength(3)
    expect(again.spans).toEqual(first.spans)
  })
})

describe('tuplets and accidentals through MuseScore', () => {
  it('leaves an automatic reminder accidental to the program that opens the file', () => {
    const { again } = throughMuseScore(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>1</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${quarter('F', '<accidental cautionary="yes" parentheses="yes">natural</accidental>')}</measure></part></score-partwise>`,
    )
    expect(again.notes[0]?.courtesy).toBeUndefined()
  })

  it.each([
    ['a quarter and an eighth', ['quarter', 'eighth'], 'eighth'],
    ['an eighth and a quarter', ['eighth', 'quarter'], 'eighth'],
    ['three quarters', ['quarter', 'quarter', 'quarter'], 'quarter'],
    [
      'a quarter, two 16ths and an eighth',
      ['quarter', '16th', '16th', 'quarter', 'eighth'],
      'quarter',
    ],
  ])('counts a triplet of %s in its own unit', (_, types, unit) => {
    const lengths: Readonly<Record<string, number>> = { quarter: 8, eighth: 4, '16th': 2 }
    const inside = types.map(
      (type, at) =>
        `<note><pitch><step>C</step><octave>5</octave></pitch><duration>${lengths[type] ?? 0}</duration><voice>1</voice><type>${type}</type><time-modification><actual-notes>3</actual-notes><normal-notes>2</normal-notes></time-modification><notations>${at === 0 ? '<tuplet type="start"/>' : ''}${at === types.length - 1 ? '<tuplet type="stop"/>' : ''}</notations></note>`,
    )
    const mscx = musicXmlToMscx(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>12</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${inside.join('')}<note><rest/><duration>12</duration><voice>1</voice><type>quarter</type></note></measure></part></score-partwise>`,
    )
    expect([...mscx.matchAll(/<baseNote>(\w+)/g)].map(([, base]) => base)).toEqual([unit])
    expect(mscx).toContain('<endTuplet/><Rest>')
  })

  it('keeps an unusual tuplet’s ratio and sides, and an accidental in brackets', () => {
    const five = (step: string, at: 'start' | 'stop' | '') =>
      `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>16th</type>${step === 'F' ? '<accidental parentheses="yes">natural</accidental>' : ''}<time-modification><actual-notes>5</actual-notes><normal-notes>2</normal-notes><normal-type>16th</normal-type></time-modification>${at ? `<notations><tuplet type="${at}"${at === 'start' ? ' show-number="both" bracket="no" placement="below"' : ''}/></notations>` : ''}</note>`
    const { first, again } = throughMuseScore(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>40</divisions><time><beats>1</beats><beat-type>8</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${five('C', 'start')}${five('D', '')}${five('F', '')}${five('G', '')}${five('A', 'stop')}</measure></part></score-partwise>`,
    )
    expect(first.notes[0]?.marks).toMatchObject({
      ratio: { num: 5, numbase: 2 },
      tupletNoBracket: true,
      tupletSide: 'below',
    })
    expect(first.notes[2]?.courtesy).toBe(true)
    expect(again.notes).toEqual(first.notes)
  })
})

it('keeps a 128th note as long as MuseScore wrote it', () => {
  const short = MUSESCORE_3.replace(
    '<durationType>quarter</durationType>',
    '<durationType>128th</durationType>',
  )
  const durations = (source: string) =>
    [...mscxToMusicXml(source).matchAll(/<duration>(\d+)<\/duration>/g)].map((each) =>
      Number(each[1]),
    )
  const divisions = Number(/<divisions>(\d+)</.exec(mscxToMusicXml(short))?.[1])
  expect(durations(short)[0]).toBe(divisions / 32)
})

it('keeps a double barline inside a bar, and doesn’t take it for the bar’s end', () => {
  const half = '<Chord><durationType>half</durationType><Note><pitch>72</pitch></Note></Chord>'
  const { first, again } = throughMuseScore(
    mscxToMusicXml(museScore(`${half}<BarLine><subtype>double</subtype></BarLine>${half}`)),
  )
  for (const { bars } of [first, again]) {
    expect(bars[0]?.midBarlines).toEqual([{ at: 2 * TICKS_PER_BEAT, barline: 'double' }])
    expect(bars[0]?.barline).toBeUndefined()
  }
})

const inMusicXml = (inside: string) =>
  `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>2</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>${inside}</measure></part></score-partwise>`
const written = (step: string, beats: number, voice = 1, notations = '', before = '') =>
  `<note>${before}<pitch><step>${step}</step><octave>5</octave></pitch><duration>${beats * 2}</duration><voice>${voice}</voice>${notations ? `<notations>${notations}</notations>` : ''}</note>`
const rested = (beats: number, notations = '') =>
  `<note><rest/><duration>${beats * 2}</duration><voice>1</voice>${notations ? `<notations>${notations}</notations>` : ''}</note>`
const directed = (mark: string, voice = 1, offset = 0) =>
  `<direction><direction-type>${mark}</direction-type>${offset ? `<offset>${offset * 2}</offset>` : ''}<voice>${voice}</voice></direction>`
const BACK = '<backup><duration>8</duration></backup>'
const NEXT_WRITTEN_BAR = '</measure><measure number="2">'
const BAR_LINE = '</voice></Measure><Measure><voice>'
const placed = ({ notes }: ReturnType<typeof readMusicXml>) =>
  notes.map((n) => [n.startTick / QUARTER, n.durationTicks / QUARTER, n.midi])
const voiced = ({ notes }: ReturnType<typeof readMusicXml>) =>
  notes.map((n) => [n.voice, n.startTick / QUARTER, n.midi])

describe('notes that keep their pitch, place and voice through MuseScore', () => {
  const line = (type: string) => directed(`<octave-shift type="${type}" size="8"/>`)

  it.each([
    [
      'from the bar’s start',
      `${line('down')}${written('C', 2)}${line('stop')}${written('D', 2)}${BACK}${written('E', 2, 2)}${written('F', 2, 2)}`,
    ],
    [
      'over the bar line',
      `${written('C', 2)}${line('down')}${written('D', 2)}${BACK}${written('E', 2, 2)}${written('F', 2, 2)}${NEXT_WRITTEN_BAR}${written('C', 2)}${line('stop')}${written('D', 2)}${BACK}${written('E', 2, 2)}${written('F', 2, 2)}`,
    ],
  ])('sounds both voices as they were under an octave line %s', (_, inside) => {
    const { first, again } = throughMuseScore(inMusicXml(inside))
    expect(placed(again)).toEqual(placed(first))
  })

  it('draws one octave line where both voices have it', () => {
    const both = [1, 2].map(
      (voice) =>
        `${directed('<octave-shift type="down" size="8"/>', voice)}${written('C', 4, voice)}${directed('<octave-shift type="stop" size="8"/>', voice)}`,
    )
    const mscx = musicXmlToMscx(inMusicXml(both.join(BACK)))
    expect(mscx.match(/<Ottava>/g)).toHaveLength(1)
    expect([...mscx.matchAll(/<pitch>(\d+)/g)].map(([, pitch]) => pitch)).toEqual(['60', '60'])
  })

  it('keeps a lower voice that sounds alone at first in its own voice', () => {
    const { first, again } = throughMuseScore(
      inMusicXml(
        `${written('E', 4, 2)}${NEXT_WRITTEN_BAR}${written('C', 4)}${BACK}${written('E', 4, 2)}`,
      ),
    )
    expect(voiced(again)).toEqual(voiced(first))
  })

  it('keeps the bar its length where four voices sound under a chord symbol inside a note', () => {
    const voices = [1, 2, 3, 4].map((voice) => written('CEGB'.charAt(voice - 1), 4, voice))
    const { first, again } = throughMuseScore(
      inMusicXml(
        `<harmony><root><root-step>C</root-step></root><kind>major</kind><offset>4</offset></harmony>${voices.join(BACK)}`,
      ),
    )
    expect(again.bars).toEqual(first.bars)
    expect(again.chords).toEqual(first.chords)
    expect(voiced(again)).toEqual(voiced(first))
  })

  it.each(['MeasureRepeat', 'RepeatMeasure'])('plays the bar before at a %s', (sign) => {
    const score = inMuseScore(
      `${chordOf('half', '<Lyrics><text>la</text></Lyrics>')}${chordOf('half')}${BAR_LINE}<${sign}><durationType>measure</durationType></${sign}>${BAR_LINE}<${sign}><durationType>measure</durationType></${sign}>`,
    )
    expect(placed(score)).toEqual([0, 2, 4, 6, 8, 10].map((at) => [at, 2, 72]))
    expect(score.notes.map(({ lyrics }) => lyrics !== undefined)).toEqual([
      true,
      ...Array.from({ length: 5 }, () => false),
    ])
    expect(score.bars.map(({ barRepeat }) => barRepeat)).toEqual([undefined, 1, 1])
  })

  it('plays the two bars before at a sign for two bars', () => {
    const bar = (count: number, inside: string) =>
      `</voice></Measure><Measure><measureRepeatCount>${count}</measureRepeatCount><voice>${inside}`
    const score = inMuseScore(
      `${chordOf('whole')}${BAR_LINE}${chordOf('half')}${chordOf('half')}${bar(1, '<MeasureRepeat><subtype>2</subtype><durationType>measure</durationType></MeasureRepeat>')}${bar(2, '<Rest><durationType>measure</durationType><duration>4/4</duration></Rest>')}`,
    )
    expect(placed(score).map(([at]) => at)).toEqual([0, 4, 6, 8, 12, 14])
    expect(score.bars.map(({ barRepeat }) => barRepeat)).toEqual([
      undefined,
      undefined,
      2,
      undefined,
    ])
  })

  it('times a triplet inside a triplet, and the notes after it', () => {
    const three = (base: string, inside: string) =>
      `<Tuplet><normalNotes>2</normalNotes><actualNotes>3</actualNotes><baseNote>${base}</baseNote></Tuplet>${inside}<endTuplet/>`
    const score = inMuseScore(
      `${three('quarter', `${chordOf('quarter')}${three('eighth', chordOf('eighth').repeat(3))}${chordOf('quarter')}`)}${chordOf('half')}`,
    )
    expect(score.notes.map((n) => [n.startTick, n.durationTicks])).toEqual([
      [0, 6720],
      [6720, 2240],
      [8960, 2240],
      [11_200, 2240],
      [13_440, 6720],
      [20_160, 20_160],
    ])
  })

  it.each([
    ['first', ['eighth', 'quarter', 'quarter']],
    ['last', ['quarter', 'quarter', 'eighth']],
  ])('opens and closes a triplet whose %s beat is a triplet', (_, beats) => {
    const three = (base: string, inside: string) =>
      `<Tuplet><normalNotes>2</normalNotes><actualNotes>3</actualNotes><baseNote>${base}</baseNote></Tuplet>${inside}<endTuplet/>`
    const inside = beats.map((beat) =>
      beat === 'eighth' ? three(beat, chordOf(beat).repeat(3)) : chordOf(beat),
    )
    const xml = mscxToMusicXml(museScore(three('quarter', inside.join('')) + chordOf('half')))
    const marks = xml
      .split('<note')
      .slice(1)
      .map((note) => [...note.matchAll(/<tuplet type="(\w+)"/g)].map(([, type]) => type))
    expect(marks).toEqual([['start'], [], [], [], ['stop'], []])
  })

  it.each([
    ['another note follows', chordOf('half'), [undefined, 1]],
    ['the next bar opens', BAR_LINE + chordOf('whole'), [undefined, 1]],
  ])('puts a grace note played after its note before what follows: %s', (_, after, graces) => {
    const first = after.startsWith('<Chord') ? 'half' : 'whole'
    const { notes } = inMuseScore(
      `${chordOf('eighth', '<grace16after/>')}${chordOf(first)}${after}`,
    )
    expect(notes.map(({ marks }) => marks?.grace?.length)).toEqual(graces)
  })
})

describe('marks that stay where they were through MuseScore', () => {
  it('changes the tempo inside a bar on its beat', () => {
    const allegro =
      '<direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>120</per-minute></metronome></direction-type><sound tempo="120"/></direction>'
    const adagio =
      '<direction placement="above"><direction-type><words>Adagio</words></direction-type><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>50</per-minute></metronome></direction-type><offset>4</offset><sound tempo="50"/></direction>'
    const { first, again } = throughMuseScore(inMusicXml(allegro + adagio + written('C', 4)))
    expect(first.bars[0]?.tempoChanges).toHaveLength(1)
    expect(again.bars).toEqual(first.bars)
  })

  it('holds a syllable over every note MuseScore draws its line to', () => {
    const { notes } = inMuseScore(
      `${chordOf('quarter', '<Lyrics><ticks_f>3/4</ticks_f><text>Ah</text></Lyrics><Lyrics><no>1</no><ticks_f>1/2</ticks_f><text>Oh</text></Lyrics>')}${chordOf('quarter')}${chordOf('quarter')}${chordOf('quarter')}`,
    )
    expect(notes[0]?.lyrics?.map((syllable) => syllable?.held)).toEqual([3, 2])
  })

  it('keeps a syllable held in one verse while the other sings on', () => {
    const { notes } = inMuseScore(
      `${chordOf('half', '<Lyrics><ticks_f>1/2</ticks_f><text>Ah</text></Lyrics><Lyrics><no>1</no><text>Oh</text></Lyrics>')}${chordOf('half', '<Lyrics><no>1</no><text>la</text></Lyrics>')}`,
    )
    expect(notes[0]?.lyrics?.map((syllable) => syllable?.held)).toEqual([1, 0])
  })

  const wedge = (type: string, voice: number, more = '') =>
    directed(`<wedge type="${type}" number="${voice}"${more}/>`, voice)

  it('keeps a hairpin in each of two voices over the bar line', () => {
    const bars = [1, 2].map((voice) => wedge('crescendo', voice) + written('C', 4, voice))
    const ends = [1, 2].map(
      (voice) => written('D', 2, voice) + wedge('stop', voice) + written('E', 2, voice),
    )
    const { first, again } = throughMuseScore(
      inMusicXml(`${bars.join(BACK)}${NEXT_WRITTEN_BAR}${ends.join(BACK)}`),
    )
    expect(first.spans).toHaveLength(2)
    expect(again.spans).toEqual(first.spans)
  })

  it('keeps the words cresc. and dim. of two voices apart', () => {
    const said = (words: string, voice: number) =>
      `<direction placement="below"><direction-type><words>${words}</words></direction-type><direction-type><dashes type="start" number="${voice}"/></direction-type><voice>${voice}</voice></direction>${written('C', 2, voice)}${directed(`<dashes type="stop" number="${voice}"/>`, voice)}${written('D', 2, voice)}`
    const { first, again } = throughMuseScore(
      inMusicXml(`${said('cresc.', 1)}${BACK}${said('dim.', 2)}`),
    )
    expect(first.spans.map(({ voice }) => voice)).toHaveLength(2)
    expect(again.spans).toEqual(first.spans)
  })

  it.each([' print-object="no"', ' niente="yes"'])('keeps a hairpin with%s', (look) => {
    const { first, again } = throughMuseScore(
      inMusicXml(
        `${wedge('diminuendo', 1, look)}${written('C', 2)}${wedge('stop', 1)}${written('D', 2)}`,
      ),
    )
    expect(again.spans).toEqual(first.spans)
  })

  it.each([
    ['crescendo', 'start'],
    ['diminuendo', 'start'],
    ['diminuendo', 'stop'],
  ])('keeps the niente of a %s written at its %s, and writes it where it stands', (type, end) => {
    const niente = (at: string) => (at === end ? ' niente="yes"' : '')
    const source = inMusicXml(
      `${wedge(type, 1, niente('start'))}${written('C', 2)}${wedge('stop', 1, niente('stop'))}${written('D', 2)}`,
    )
    const { first, again } = throughMuseScore(source)
    expect(first.spans.map(({ span }) => span.kind === 'hairpin' && span.niente)).toEqual([true])
    expect(again.spans).toEqual(first.spans)
    expect(mscxToMusicXml(musicXmlToMscx(source)).match(/<wedge [^>]*niente="yes"[^>]*>/g)).toEqual(
      [expect.stringContaining(`type="${type === 'crescendo' ? type : 'stop'}"`)],
    )
  })

  it('keeps the signs on the struck note of a chord with a held one', () => {
    const held = written('C', 2, 1, '<tied type="start"/>').replace(
      '<voice>',
      '<tie type="start"/><voice>',
    )
    const chord = `${written('C', 2, 1, '<tied type="stop"/>').replace('<voice>', '<tie type="stop"/><voice>')}${written('E', 2, 1, '<ornaments><trill-mark/></ornaments><technical><up-bow/></technical><articulations><accent/></articulations>', '<chord/>')}`
    const { first, again } = throughMuseScore(inMusicXml(held + chord))
    const marks = first.notes.at(-1)?.marks
    expect(marks).toMatchObject({ ornament: 'trill' })
    expect(again.notes.at(-1)?.marks?.ornament).toBe('trill')
    expect(new Set(again.notes.at(-1)?.marks?.articulations)).toEqual(new Set(marks?.articulations))
  })

  it.each([
    ['3.6.2', 'ornamentTrill', 'trill'],
    ['3.6.2', 'ornamentTurn', 'turn'],
    ['3.6.2', 'ornamentMordent', 'lower-mordent'],
    ['3.5.2', 'ornamentMordent', 'mordent'],
    ['3.5.2', 'ornamentMordentInverted', 'lower-mordent'],
  ])(
    'reads an ornament MuseScore %s keeps as an articulation: %s',
    (version, subtype, ornament) => {
      const inside = `<Articulation><subtype>${subtype}</subtype></Articulation>`
      const source = museScore(chordOf('whole', inside)).replace(
        '<Score>',
        `<programVersion>${version}</programVersion><Score>`,
      )
      const { notes } = readMusicXml(mscxToMusicXml(source))
      expect(notes[0]?.marks?.ornament).toBe(ornament)
    },
  )

  it('writes N.C. where the harmony stops', () => {
    const mscx = musicXmlToMscx(
      inMusicXml(
        `<harmony><root><root-step>C</root-step></root><kind text="N.C.">none</kind></harmony>${written('C', 4)}`,
      ),
    )
    expect(mscx).toContain('<Harmony><name>N.C.</name></Harmony>')
  })

  it('keeps a slur that ends on a rest', () => {
    const { first, again } = throughMuseScore(
      inMusicXml(
        `${written('C', 2, 1, '<slur type="start" number="1"/>')}${rested(2, '<slur type="stop" number="1"/>')}`,
      ),
    )
    expect(first.spans).toHaveLength(1)
    expect(again.spans).toEqual(first.spans)
  })

  it('keeps a tie from a grace note to its note', () => {
    const grace =
      '<note><grace slash="yes"/><pitch><step>C</step><octave>5</octave></pitch><tie type="start"/><voice>1</voice><type>eighth</type><notations><tied type="start"/></notations></note>'
    const { first, again } = throughMuseScore(
      inMusicXml(
        `${grace}${written('C', 4, 1, '<tied type="stop"/>').replace('<voice>', '<tie type="stop"/><voice>')}`,
      ),
    )
    expect(first.spans).toHaveLength(1)
    expect(again.spans).toEqual(first.spans)
  })

  it('keeps a note value set equal to another, and its speed for MuseScore', () => {
    const equation =
      '<metronome><beat-unit>quarter</beat-unit><beat-unit-dot/><beat-unit>half</beat-unit></metronome>'
    const source = inMusicXml(
      `<direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>90</per-minute></metronome></direction-type><sound tempo="90"/></direction>${written('C', 2)}${directed(equation)}${written('D', 2)}`,
    )
    const { first, again } = throughMuseScore(source)
    expect(first.notes[1]?.marks?.tempoEquation).toEqual({ from: '4.', to: '2' })
    expect(again.notes).toEqual(first.notes)
    expect(musicXmlToMscx(source)).toContain('<tempo>2</tempo>')
  })

  it('ends a hairpin where its end stands, as MuseScore does, whatever length the file gives', () => {
    const { spans } = inMuseScore(
      `<Spanner type="HairPin"><HairPin><subtype>1</subtype></HairPin><next><location><fractions>3/8</fractions></location></next></Spanner>${chordOf('half')}<Spanner type="HairPin"><prev><location><fractions>-3/8</fractions></location></prev></Spanner>${chordOf('half')}`,
    )
    expect(spans.map(({ span }) => [span.from, span.to])).toEqual([[0, 2 * QUARTER]])
  })

  it('keeps the hyphen MuseScore sets as a symbol inside a word', () => {
    const { notes } = inMuseScore(
      chordOf('whole', '<Lyrics><text>Nu<sym>functionMinus</sym>i</text></Lyrics>'),
    )
    expect(notes[0]?.lyrics?.[0]?.text).toBe('Nu-i')
  })

  it.each([
    ['<sym>coda</sym> Coda', 'Coda'],
    ['B<sym>accidentalFlat</sym> clarinet', 'B♭ clarinet'],
  ])('reads the words of %s', (words, text) => {
    const { notes } = inMuseScore(`<StaffText><text>${words}</text></StaffText>${WHOLE}`)
    expect(notes[0]?.marks?.text).toBe(text)
  })

  it('reads the beat of a metronome mark in bold', () => {
    const score = inMuseScore(
      `<Tempo><tempo>2</tempo><text><b><sym>metNoteHalfUp</sym> = 60</b></text></Tempo>${WHOLE}`,
    )
    expect(score).toMatchObject({ tempoUnit: '2', tempo: 120 })
  })

  it('counts the bars from one again after a section break', () => {
    const { bars } = inMuseScore(
      `${WHOLE}${BAR_LINE}${WHOLE}</voice><LayoutBreak><subtype>section</subtype></LayoutBreak></Measure><Measure><voice>${WHOLE}${BAR_LINE}${WHOLE}`,
    )
    expect(bars.map(({ numberFrom }) => numberFrom)).toEqual([undefined, undefined, 1, undefined])
  })
})
