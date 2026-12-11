import { describe, expect, it } from 'vitest'
import { isMscx, musicXmlToMscx, mscxToMusicXml } from './mscx'
import { readMusicXml } from './read'

/** A MuseScore 3 score as MuseScore writes one: two staves of a piano, its frame, its marks. */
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

describe('isMscx', () => {
  it('tells MuseScore’s score from MusicXML', () => {
    expect(isMscx(MUSESCORE_3)).toBe(true)
    expect(isMscx('<?xml version="1.0"?><score-partwise/>')).toBe(false)
  })
})

describe('mscxToMusicXml', () => {
  const score = readMusicXml(mscxToMusicXml(MUSESCORE_3))

  it('reads the title from the frame, and the credits', () => {
    expect(score.title).toBe('Little Song')
    expect(score.composer).toBe('J. Composer')
    expect(score.lyricist).toBe('W. Poet')
    expect(score.arranger).toBe('A. Arranger')
  })

  it('reads the key, the common time sign, the tempo and the pickup', () => {
    expect(score.key).toMatchObject({ tonic: { letter: 'G', accidental: 0 } })
    expect(score.timeSymbol).toBe(true)
    expect(score.tempo).toBe(120)
    expect(score.bars[0]?.ticks).toBeLessThan(score.bars[1]?.ticks ?? 0)
  })

  it('reads each staff’s notes: ties, a triplet, a grace note, chords and a second voice', () => {
    const top = score.notes.filter((note) => note.staff === 0).map((note) => note.midi)
    // The tied B sounds once, for a half and a triplet eighth.
    expect(top).toEqual([67, 71, 72, 74, 79])
    const tied = score.notes.find((note) => note.staff === 0 && note.midi === 71)
    expect(tied && tied.durationTicks > (score.notes[0]?.durationTicks ?? 0)).toBe(true)
    const bottom = score.notes.filter((note) => note.staff === 1).map((note) => note.midi)
    expect(bottom).toEqual(expect.arrayContaining([43, 50, 38]))
    expect(score.staves[1]?.clef).toBe('bass')
  })

  it('reads the marks: words, a held syllable, a chord symbol, a fingering, the repeat and the end', () => {
    const notes = score.notes.filter((note) => note.staff === 0)
    expect(notes[0]?.lyrics?.[0]?.text).toBe('Hal')
    expect(notes[0]?.marks?.dynamic).toBe('mp')
    expect(notes[1]?.lyrics?.[0]?.text).toBe('le')
    expect(notes[2]?.marks?.grace?.[0]?.midi).toBe(74)
    expect(notes[2]?.marks?.articulations).toContain('staccato')
    expect(notes[3]?.finger).toBe(3)
    expect(notes[4]?.marks?.articulations).toContain('fermata')
    expect(notes[4]?.marks?.expression ?? notes[4]?.marks?.text).toBe('dolce')
    expect(score.chords[0]?.chord).toMatchObject({ root: { letter: 'G' }, quality: 'd7' })
    expect(score.bars[1]?.repeatStart).toBe(true)
    expect(score.bars[2]?.barline).toBe('final')
  })
})

describe('musicXmlToMscx', () => {
  it('writes MuseScore’s score that reads back as the same music', () => {
    const musicXml = mscxToMusicXml(MUSESCORE_3)
    const mscx = musicXmlToMscx(musicXml)
    expect(mscx).toContain('<museScore version="4.20">')
    expect(mscx).toContain('<defaultClef>F</defaultClef>')
    const again = readMusicXml(mscxToMusicXml(mscx))
    const first = readMusicXml(musicXml)
    expect(
      again.notes.map(({ midi, startTick, durationTicks }) => [midi, startTick, durationTicks]),
    ).toEqual(
      first.notes.map(({ midi, startTick, durationTicks }) => [midi, startTick, durationTicks]),
    )
    expect(again.chords).toEqual(first.chords)
    expect(again.title).toBe('Little Song')
  })
})
