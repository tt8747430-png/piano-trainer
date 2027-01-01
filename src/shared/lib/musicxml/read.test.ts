import { describe, expect, it } from 'vitest'
import { readMusicXml } from './read'

const HALF = 20_160

const note = (step: string, octave: number, extra: string) =>
  `<note><pitch><step>${step}</step><octave>${octave}</octave></pitch><duration>2</duration>${extra}<type>half</type></note>`

const CHORD_WITHOUT_ITS_VOICE = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>
      ${note('C', 5, '<voice>1</voice><staff>1</staff>')}${note('C', 5, '<voice>1</voice><staff>1</staff>')}
      <backup><duration>4</duration></backup>
      <forward><duration>2</duration><voice>2</voice><staff>2</staff></forward>
      ${note('D', 1, '<voice>2</voice><staff>2</staff>')}
      ${note('D', 2, '<chord/><staff>2</staff>')}
    </measure>
  </part>
</score-partwise>`

describe('readMusicXml', () => {
  it('puts a chord note written without its voice in the voice of the note it joins', () => {
    const low = readMusicXml(CHORD_WITHOUT_ITS_VOICE).notes.filter((n) => n.midi < 48)
    expect(low.map((n) => [n.midi, n.startTick, n.durationTicks, n.voice])).toEqual([
      [26, HALF, HALF, low[0]?.voice],
      [38, HALF, HALF, low[0]?.voice],
    ])
  })

  it('reads a cue note as a small note that does not play, as Dorico’s cues', () => {
    const cued = CHORD_WITHOUT_ITS_VOICE.replace(
      "${note('C', 5, '<voice>1</voice><staff>1</staff>')}${note('C', 5, '<voice>1</voice><staff>1</staff>')}",
      '',
    ).replace(
      '<backup><duration>4</duration></backup>',
      `<note><cue/><pitch><step>E</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type><staff>1</staff></note><backup><duration>4</duration></backup>`,
    )
    const read = readMusicXml(cued)
    const cue = read.notes.find((n) => n.midi === 76)
    expect(cue?.marks).toMatchObject({ cue: true, mute: true })
    expect(read.leftOut?.notes ?? 0).toBe(0)
  })

  const dynamics = (software: string, places: readonly number[]) => {
    const marks = places.map(
      (y) =>
        `<direction placement="below"><direction-type><dynamics relative-y="${y}"><p/></dynamics></direction-type><staff>1</staff></direction>${note(
          'C',
          5,
          '<voice>1</voice><staff>1</staff>',
        )
          .replace(/2<\/duration>/, '1</duration>')
          .replace('half', 'quarter')}`,
    )
    return readMusicXml(`<score-partwise version="4.0">
      <identification><encoding><software>${software}</software></encoding></identification>
      <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
      <part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>${marks.join('')}</measure></part>
    </score-partwise>`).notes.map((n) => n.marks?.offset?.dynamic?.y ?? 0)
  }

  it('takes the place MuseScore gives every dynamic as its style, and keeps a real move', () => {
    expect(dynamics('MuseScore 3.6.2', [-25, -25, -25, -45])).toEqual([0, 0, 0, -4])
  })

  it('keeps the moves another program wrote', () => {
    expect(dynamics('Piano Trainer', [-25, -25, -25, -45])).toEqual([-5, -5, -5, -9])
  })

  it('reads a bare number that repeats the tempo as the tempo, not as its words', () => {
    const slow = (words: string) =>
      readMusicXml(
        CHORD_WITHOUT_ITS_VOICE.replace(
          '</attributes>',
          `</attributes><direction placement="above"><direction-type><words>${words}</words></direction-type><sound tempo="53"/></direction>`,
        ),
      )
    expect(slow('53')).toMatchObject({ tempo: 53 })
    expect(slow('53').tempoText).toBeUndefined()
    expect(slow('Più calmo').tempoText).toBe('Più calmo')
    expect(slow('Lento').tempoText).toBe('Lento')
    expect(slow('Lento').notes.some((n) => n.marks?.expression)).toBe(false)
  })

  it('plays a tempo the file does not print, and leaves it off the page', () => {
    const tempo = (type: string, bpm: number) =>
      `<direction><direction-type>${type}</direction-type><sound tempo="${bpm}"/></direction>`
    const read = readMusicXml(
      CHORD_WITHOUT_ITS_VOICE.replace(
        '</attributes>',
        `</attributes>${tempo('<words>Andante cantabile</words>', 48)}`,
      )
        .replace('<backup>', `${tempo('<words>50</words>', 50)}<backup>`)
        .replace(
          '</part>',
          `<measure number="2">${tempo('<words>Con moto ma calmo</words>', 60)}${note('C', 5, '<voice>1</voice>')}
          ${tempo('<metronome print-object="no"><beat-unit>quarter</beat-unit><per-minute>70</per-minute></metronome>', 70)}</measure></part>`,
        ),
    )
    expect(read).toMatchObject({
      tempo: 48,
      tempoText: 'Andante cantabile',
      tempoLook: 'words',
    })
    expect(read.bars.map((bar) => bar.tempoChanges)).toEqual([
      [{ tempo: 50, at: 2 * HALF, hidden: true }],
      [
        { tempo: 60, text: 'Con moto ma calmo', wordOnly: true },
        { tempo: 70, at: HALF, hidden: true },
      ],
    ])
  })

  it('plays a tempo written on its own, outside any direction', () => {
    const read = readMusicXml(
      CHORD_WITHOUT_ITS_VOICE.replace('<backup>', '<sound tempo="72"/><backup>').replace(
        '</attributes>',
        '</attributes><sound tempo="60"/>',
      ),
    )
    expect(read.tempo).toBe(60)
    expect(read.bars[0]?.tempoChanges).toEqual([{ tempo: 72, at: 2 * HALF, hidden: true }])
  })

  it('reads a French violin clef, G on the first line', () => {
    const french = CHORD_WITHOUT_ITS_VOICE.replace(
      '<staves>2</staves>',
      '<staves>2</staves><clef number="1"><sign>G</sign><line>1</line></clef>',
    )
    const read = readMusicXml(french)
    expect(JSON.stringify(read)).toContain('french-violin')
    expect(read.leftOut?.notes ?? 0).toBe(0)
  })
})

describe('a key in a church mode', () => {
  it('keeps D as the tonic of <mode>dorian</mode> with no sharps or flats', () => {
    const dorian = CHORD_WITHOUT_ITS_VOICE.replace(
      '<divisions>1</divisions>',
      '<divisions>1</divisions><key><fifths>0</fifths><mode>dorian</mode></key>',
    )
    expect(readMusicXml(dorian).key).toMatchObject({ tonic: { letter: 'D' }, mode: 'dorian' })
  })
})

describe('a key of one sharp over E, B and E in the bass', () => {
  it.each([
    ['aeolian', 'E', true],
    ['ionian', 'G', false],
    ['major', 'G', false],
    ['none', 'E', true],
    ['hypodorian', 'E', true],
  ])('in the mode %s has the tonic %s', (mode, letter, minor) => {
    const key = `<attributes><divisions>1</divisions><key><fifths>1</fifths><mode>${mode}</mode></key></attributes>`
    const bars = ['E', 'B', 'E'].map(
      (step, index) =>
        `<measure number="${index + 1}">${index === 0 ? key : ''}${note(step, 3, '')}${note(step, 3, '')}</measure>`,
    )
    const read = readMusicXml(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">${bars.join('')}</part></score-partwise>`,
    )
    expect(read.key).toMatchObject({ tonic: { letter }, minor })
  })
})

describe('senza misura', () => {
  it('reads an unmeasured passage as a hidden time signature with bars as long as their notes', () => {
    const free = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes><divisions>1</divisions><time><senza-misura/></time></attributes>
      ${note('C', 5, '')}${note('D', 5, '')}${note('E', 5, '')}
    </measure>
    <measure number="2">${note('F', 5, '')}</measure>
  </part>
</score-partwise>`
    const read = readMusicXml(free)
    expect(read.timeHidden).toBe(true)
    expect(read.leftOut.timeSignatures).toBeUndefined()
    expect(read.bars.map((bar) => bar.ticks)).toEqual([3 * HALF, HALF])
  })
})

const pitched = (step: string, instrument: string) =>
  `<note><pitch><step>${step}</step><octave>5</octave></pitch><duration>4</duration><instrument id="${instrument}"/><voice>1</voice><type>whole</type></note>`

const FLUTE_TO_PICCOLO = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list>
    <score-part id="P1">
      <part-name>Flute</part-name>
      <score-instrument id="P1-I1"><instrument-name>Flute</instrument-name></score-instrument>
      <score-instrument id="P1-I2"><instrument-name>Piccolo</instrument-name></score-instrument>
      <midi-instrument id="P1-I1"><midi-channel>1</midi-channel><midi-program>74</midi-program></midi-instrument>
      <midi-instrument id="P1-I2"><midi-channel>2</midi-channel><midi-program>73</midi-program></midi-instrument>
    </score-part>
  </part-list>
  <part id="P1">
    <measure number="1">
      <attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes>
      ${pitched('C', 'P1-I1')}
    </measure>
    <measure number="2">
      <direction placement="above">
        <direction-type><words>To Piccolo</words></direction-type>
        <sound><instrument-change id="P1-I2"><instrument-sound>wind.flutes.flute.piccolo</instrument-sound></instrument-change></sound>
      </direction>
      ${pitched('D', 'P1-I2')}
    </measure>
    <measure number="3">
      ${pitched('E', 'P1-I2')}
    </measure>
  </part>
</score-partwise>`

const DRUM_KIT = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list>
    <score-part id="P1">
      <part-name>Drumset</part-name>
      <score-instrument id="P1-I36"><instrument-name>Bass Drum</instrument-name></score-instrument>
      <score-instrument id="P1-I39"><instrument-name>Snare</instrument-name></score-instrument>
    </score-part>
  </part-list>
  <part id="P1">
    <measure number="1">
      <attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>percussion</sign></clef></attributes>
      <note><unpitched><display-step>F</display-step><display-octave>4</display-octave></unpitched><duration>2</duration><instrument id="P1-I36"/><voice>1</voice><type>half</type></note>
      <note><unpitched><display-step>C</display-step><display-octave>5</display-octave></unpitched><duration>2</duration><instrument id="P1-I39"/><voice>1</voice><type>half</type></note>
    </measure>
  </part>
</score-partwise>`

describe('readMusicXml instrument changes', () => {
  it('reads a part whose notes change instrument as one player with a staff per instrument', () => {
    const score = readMusicXml(FLUTE_TO_PICCOLO)
    expect(score.parts).toEqual([
      {
        name: 'Flute',
        staves: [0, 1],
        instruments: [
          { name: 'Flute', staves: [0] },
          { name: 'Piccolo', staves: [1] },
        ],
      },
    ])
    expect(score.notes.map((n) => [n.staff, n.midi])).toEqual([
      [0, 72],
      [1, 74],
      [1, 76],
    ])
    expect(JSON.stringify(score)).not.toContain('To Piccolo')
  })

  it('leaves out only the words that name the new instrument', () => {
    const beside =
      '<direction-type><dynamics><p/></dynamics></direction-type><direction-type><words>1. solo</words></direction-type>'
    const score = readMusicXml(
      FLUTE_TO_PICCOLO.replace(
        '<direction-type><words>To Piccolo</words></direction-type>',
        `$&${beside}`,
      ).replace('<sound><instrument-change', '<sound tempo="90"><instrument-change'),
    )
    expect(score.notes[1]?.marks).toMatchObject({ dynamic: 'p' })
    expect(JSON.stringify(score)).toContain('1. solo')
    expect(JSON.stringify(score)).not.toContain('To Piccolo')
    expect(score.tempo).toBe(90)
  })

  it('keeps a drum kit, whose instruments sound together, as one instrument', () => {
    expect(readMusicXml(DRUM_KIT).parts).toEqual([{ name: 'Drumset', staves: [0] }])
  })
})

describe('a piece whose file says major and whose title says minor', () => {
  const bar = (n: number, fifths: number | null, step: string) =>
    `<measure number="${n}"><attributes><divisions>1</divisions>${
      fifths === null ? '' : `<key><fifths>${fifths}</fifths><mode>major</mode></key>`
    }</attributes>${note(step, 3, '')}</measure>`
  const piece = (title: string) => `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <work><work-title>${title}</work-title></work>
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">${bar(1, 0, 'E')}${bar(2, 3, 'A')}${bar(3, 0, 'A')}</part>
</score-partwise>`

  it('opens in the minor, and comes back to it after another key', () => {
    const read = readMusicXml(piece('Waltz in A minor'))
    expect(read.key).toMatchObject({ tonic: { letter: 'A' }, minor: true })
    expect(read.bars[1]?.key).toMatchObject({ tonic: { letter: 'A' }, minor: false })
    expect(read.bars[2]?.key).toMatchObject({ tonic: { letter: 'A' }, minor: true })
  })

  it('stays in the major the file states under any other title', () => {
    expect(readMusicXml(piece('Waltz')).key).toMatchObject({ tonic: { letter: 'C' }, minor: false })
  })
})

it.each([
  ['-600', -80],
  ['600', 80],
  ['6.25', 1.25],
])('keeps a mark placed at %s tenths within reach', (tenths, y) => {
  const score = readMusicXml(
    `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes><direction><direction-type><dynamics relative-y="${tenths}"><p/></dynamics></direction-type></direction><note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note></measure></part></score-partwise>`,
  )

  expect(score.notes[0]?.marks?.offset).toEqual({ dynamic: { x: 0, y } })
})
