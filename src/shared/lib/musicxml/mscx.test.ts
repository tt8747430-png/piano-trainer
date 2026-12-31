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
