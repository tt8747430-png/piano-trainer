import { describe, expect, it } from 'vitest'
import {
  beatsPerBar,
  beatsToTicks,
  METERS,
  meterParts,
  midi,
  note,
  type Clef,
  type SpelledNote,
  TICKS_PER_BEAT,
} from '@/shared/lib/music'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedMusic, TimedNote } from './types'

const B = TICKS_PER_BEAT

const n = (
  key: number,
  spelled: SpelledNote,
  hand: TimedNote['hand'],
  startTick: number,
  durationTicks: number,
): TimedNote => ({ midi: midi(key), spelled, hand, startTick, durationTicks })

const music = (notes: TimedNote[], extra: Partial<TimedMusic> = {}): TimedMusic => ({
  key: { tonic: note('D', -1), minor: false },
  meter: '4/4',
  bars: [
    { startTick: 0, beats: 4, tempo: 84 },
    { startTick: 4 * B, beats: 4, barline: 'final' },
  ],
  notes,
  chords: [{ startTick: 0, symbol: 'D♭' }],
  ...extra,
})

const marked = (marks: TimedNote['marks'], finger?: TimedNote['finger']): TimedNote => ({
  ...n(72, note('C'), 'rh', 0, B),
  ...(marks ? { marks } : {}),
  ...(finger ? { finger } : {}),
})

const mei = scoreToMei(
  notate(
    music([
      n(61, note('D', -1), 'rh', 0, B),
      n(65, note('F'), 'rh', 0, B),
      n(68, note('A', -1), 'rh', B, 0.5 * B),
      n(70, note('B', -1), 'rh', 1.5 * B, 0.5 * B),
      n(73, note('D', -1), 'rh', 2 * B, 4 * B),
      n(37, note('D', -1), 'lh', 0, 8 * B),
    ]),
  ),
  { title: 'Wonderful Grace', chordSymbols: true },
)

describe('scoreToMei', () => {
  it('writes a courtesy accidental once, on its bracketed accid, never also on the note', () => {
    const flat = { ...n(61, note('D', -1), 'rh', 0, 4 * B), courtesy: true as const }
    const written = scoreToMei(notate(music([flat])))
    const tag = /<note [^>]*pname="d"[^>]*>(?:(?!<\/note>)[\s\S])*<\/note>/.exec(written)?.[0] ?? ''
    expect(tag).toContain('<accid accid="f" accid.ges="f" enclose="paren"/>')
    expect(tag.slice(0, tag.indexOf('>'))).not.toMatch(/accid/)
  })

  it('writes each of four voices on a staff in its own layer, voices 1 and 3 stems up, 2 and 4 down, as Dorico', () => {
    const voiced = (
      key: number,
      letter: Parameters<typeof note>[0],
      at: number,
      voice?: 2 | 3 | 4,
    ) => ({
      ...n(key, note(letter), 'rh', at, 2 * B),
      ...(voice ? { voice } : {}),
    })
    const written = scoreToMei(
      notate(
        music([
          voiced(72, 'C', 0),
          voiced(69, 'A', 0, 2),
          voiced(65, 'F', 0, 3),
          voiced(62, 'D', 2 * B, 4),
        ]),
      ),
    )
    const staff = /<staff n="1">.*?<\/staff>/.exec(written)?.[0] ?? ''
    const layers = staff.match(/<layer [^>]*>.*?<\/layer>/g) ?? []
    expect(layers.map((layer) => /<layer [^>]*>/.exec(layer)?.[0])).toEqual([
      '<layer n="1">',
      '<layer n="2" type="voice-2">',
      '<layer n="3" type="voice-3">',
      '<layer n="4" type="voice-4">',
    ])
    expect(layers.map((layer) => [...new Set(layer.match(/stem\.dir="\w+"/g))])).toEqual([
      ['stem.dir="up"'],
      ['stem.dir="down"'],
      ['stem.dir="up"'],
      ['stem.dir="down"'],
    ])
    expect(layers[3]).toMatch(/^<layer n="4" type="voice-4"><rest [^>]*type="hidden"\/><note /)
  })

  it('keeps a lone voice 3 in layer 3, its stems up, with no voice 2 written', () => {
    const lone = { ...n(65, note('F'), 'rh', 0, 4 * B), voice: 3 as const }
    const written = scoreToMei(notate(music([n(72, note('C'), 'rh', 0, 4 * B), lone])))
    const staff = /<staff n="1">.*?<\/staff>/.exec(written)?.[0] ?? ''
    expect(staff.match(/<layer [^>]*>/g)).toEqual(['<layer n="1">', '<layer n="3" type="voice-3">'])
  })

  describe('bar repeats and multi-bar rests (Flat’s)', () => {
    const whole = (key: number, letter: Parameters<typeof note>[0], bar: number) =>
      n(key, note(letter), 'rh', bar * 4 * B, 4 * B)
    const bars = (marks: Partial<TimedMusic['bars'][number]>[]) =>
      marks.map((mark, i) => ({ startTick: i * 4 * B, beats: 4, ...mark }))
    const measures = (written: string) => written.match(/<measure [^>]*>.*?<\/measure>/g) ?? []

    it('draws a bar repeat in its sign on every staff, a two-bar repeat’s over both its bars', () => {
      const notes = [whole(60, 'C', 0), whole(60, 'C', 1), whole(60, 'C', 2), whole(60, 'C', 3)]
      const one = measures(scoreToMei(notate(music(notes, { bars: bars([{}, { barRepeat: 1 }]) }))))
      expect(one[1]).toMatch(
        /<staff n="1"><layer n="1"><mRpt num.visible="false" xml:id="bm-1-barRepeat-1"\/><\/layer><\/staff>/,
      )
      expect(one[1]).toMatch(
        /<staff n="2"><layer n="1"><mRpt num.visible="false" xml:id="bm-1-barRepeat-2"\/><\/layer><\/staff>/,
      )
      expect(one[1]).not.toContain('<note')
      const two = measures(
        scoreToMei(notate(music(notes, { bars: bars([{}, {}, { barRepeat: 2 }, {}]) }))),
      )
      expect(
        two
          .slice(2)
          .every((m) => /<mRpt2 xml:id="bm-\d+-barRepeat-1"\/>/.test(m) && !m.includes('<note')),
      ).toBe(true)
      const cut = notate(music(notes, { bars: bars([{}, {}, { barRepeat: 2 }, {}]) }))
      const head = measures(scoreToMei({ ...cut, measures: cut.measures.slice(0, 3) }))
      expect(head[2]).toContain('<note')
    })

    it('draws a multi-bar rest as one measure counting its bars, named by its first, ending as its last', () => {
      const notes = [whole(60, 'C', 0), whole(64, 'E', 4)]
      const marks = bars([{}, { multiRest: 3 }, {}, { barline: 'double' }, {}])
      const written = measures(scoreToMei(notate(music(notes, { bars: marks }))))
      expect(written).toHaveLength(3)
      expect(written[1]).toMatch(/^<measure xml:id="m-1" n="2" right="dbl">/)
      expect(written[1]).toContain(
        '<layer n="1"><multiRest num="3" xml:id="bm-1-multiRest-1"/></layer>',
      )
      expect(written[2]).toMatch(/^<measure xml:id="m-4"/)
    })
  })

  it('writes an MEI document with the title, the key of five flats and 4/4', () => {
    expect(mei).toContain('<mei xmlns="http://www.music-encoding.org/ns/mei"')
    expect(mei).toContain('<title>Wonderful Grace</title>')
    expect(mei).toMatch(/<scoreDef[^>]* key\.sig="5f"/)
    expect(mei).toMatch(/meter\.count="4" meter\.unit="4"/)
  })

  it('starts the line on a system of its own, the encoded break Verovio lays it out by (ADR 0114)', () => {
    expect(mei).toMatch(/<section><sb\/><measure xml:id="m-0"/)
    expect(mei.match(/<sb\/>/g)).toHaveLength(1)
  })

  it('braces the grand staff, its treble and bass clefs', () => {
    expect(mei).toMatch(/<staffGrp symbol="brace" bar\.thru="true">/)
    expect(mei).toMatch(/<staffDef n="1"[^>]*clef\.shape="G" clef\.line="2"/)
    expect(mei).toMatch(/<staffDef n="2"[^>]*clef\.shape="F" clef\.line="4"/)
  })

  it('writes a chord, a beamed pair of eighths and a tie into the next bar, each note named by its staff and tick', () => {
    expect(mei).toMatch(
      /<chord xml:id="c-treble-0-1" dur="4">\s*<note xml:id="n-treble-0-1-0" pname="d" oct="4" accid\.ges="f"/,
    )
    expect(mei).toMatch(
      /<beam>\s*<note[^>]*pname="a"[^>]*dur="8"[^>]*\/>\s*<note[^>]*pname="b"[^>]*dur="8"/,
    )
    expect(mei).toMatch(
      /<tie xml:id="k-treble-20160-1-tie73" staff="1" startid="#n-treble-10080-1-0" endid="#n-treble-20160-1-0"\/>/,
    )
  })

  it('raises each end of a tie the notation makes across a barline by its own handle', () => {
    const held: TimedNote = {
      ...n(72, note('C'), 'rh', 2 * B, 4 * B),
      marks: { offsets: { 'tie72-10080-h': 2, 'tie72-10080-t': 3 } },
    }
    expect(scoreToMei(notate(music([held])))).toMatch(
      /<tie xml:id="k-treble-20160-1-tie72"[^>]*type="lift-2_3"\/>/,
    )
  })

  it('numbers each measure by its index, and writes its chord symbol, tempo and final barline', () => {
    expect(mei).toContain('<measure xml:id="m-0" n="1">')
    expect(mei).toContain('<measure xml:id="m-1" n="2" right="end">')
    expect(mei).toMatch(/<harm staff="1" tstamp="1">D♭<\/harm>/)
    expect(mei).toMatch(/<tempo staff="1" tstamp="1" mm="84" mm\.unit="4"/)
  })

  it('prints a bracketed chord symbol in round brackets and leaves a hidden one unprinted (Dorico B5)', () => {
    const chords = [
      { startTick: 0, symbol: 'G7', look: 'bracketed' as const },
      { startTick: 2 * B, symbol: 'Cmaj7', look: 'hidden' as const },
      { startTick: 4 * B, symbol: 'F#m' },
    ]
    const looked = scoreToMei(notate(music([n(61, note('D', -1), 'rh', 0, B)], { chords })), {
      chordSymbols: true,
    })
    expect(looked).toMatch(/<harm staff="1" tstamp="1">\(G<rend rend="sup">7<\/rend>\)<\/harm>/)
    expect(looked).not.toContain('Cmaj')
    expect(looked).toMatch(/<harm staff="1" tstamp="1">F♯m<\/harm>/)
    expect(looked.match(/<harm /g)).toHaveLength(2)
  })

  it('prints a tempo mark’s words before its note and number (A34)', () => {
    const said = scoreToMei(
      notate(music([n(61, note('D', -1), 'rh', 0, B)], { tempoText: 'Allegro' })),
    )
    expect(said).toMatch(/<tempo [^>]*><rend fontweight="bold">Allegro<\/rend> \S+ = 84<\/tempo>/u)
  })

  it('prints a tempo range with an en dash, its metronome the lower value', () => {
    const range = scoreToMei(notate(music([n(61, note('D', -1), 'rh', 0, B)], { tempoTo: 92 })))
    expect(range).toMatch(/<tempo [^>]*mm="84" mm\.unit="4" place="above">\S+ = 84–92<\/tempo>/u)
  })

  it('breaks a page’s systems every so many bars (A40, Measures per system)', () => {
    const four = notate(
      music([n(61, note('D', -1), 'rh', 0, B)], {
        bars: [0, 1, 2, 3].map((bar) => ({ startTick: bar * 4 * B, beats: 4 })),
      }),
    )
    const breaks = (text: string) => text.split('<sb/>').length - 1
    expect(breaks(scoreToMei(four))).toBe(1)
    expect(breaks(scoreToMei(four, { systemBars: 2 }))).toBe(2)
    expect(breaks(scoreToMei(four, { systemBars: 1 }))).toBe(4)
  })
})

describe('scoreToMei, a note’s marks and the options', () => {
  const c = (startTick: number, marks?: TimedNote['marks'], finger?: TimedNote['finger']) => ({
    ...marked(marks, finger),
    startTick,
  })
  const plain = (notes: TimedNote[]) => notate(music(notes, { chords: [] }))

  it('writes a two-note tremolo as fTrem, each note as long as the pair, its strokes as beams', () => {
    const pair = (length: number, strokes: 1 | 2 | 3) =>
      scoreToMei(
        plain([
          { ...c(0, { twoNoteTremolo: strokes }), durationTicks: length },
          { ...c(length), midi: midi(76), spelled: note('E'), durationTicks: length },
        ]),
      )
    expect(pair(B, 2)).toMatch(
      /<fTrem unitdur="16"><note xml:id="n-treble-0-1-0" pname="c" oct="5" dur="2"[^>]*\/><note xml:id="n-treble-5040-1-0" pname="e" oct="5"[^>]* dur="2"[^>]*\/><\/fTrem>/,
    )
    expect(pair(2 * B, 3)).toMatch(/<fTrem unitdur="32"><note [^>]* dur="1"/)
    expect(pair(1.5 * B, 1)).not.toContain('fTrem')
  })

  it('raises each end of a slur by its own handle', () => {
    const written = scoreToMei(
      plain([
        c(0, { slurStart: true, offsets: { slur: 1, slurTail: 4 } }),
        c(B, { slurEnd: true }),
      ]),
    )
    expect(written).toContain('startvo="1" endvo="5"')
  })

  it('writes a slur from its note to the one it ends on, a dynamic and an expression', () => {
    const written = scoreToMei(
      plain([
        c(0, { slurStart: true, dynamic: 'mf', expression: 'dolce' }),
        c(B, { slurEnd: true }),
      ]),
    )
    expect(written).toContain(
      '<slur xml:id="k-treble-0-1-slur" staff="1" startid="#n-treble-0-1-0" endid="#n-treble-5040-1-0"/>',
    )
    expect(written).toMatch(
      /<dynam xml:id="k-treble-0-1-dynamic" staff="1" startid="#n-treble-0-1-0"[^>]*>mf<\/dynam>/,
    )
    expect(written).toMatch(/<rend fontstyle="italic">dolce<\/rend>/)
  })

  it('writes each pedal event where it stands on the lowest staff of its bar, a change a bounce, a lift after the last note in the last bar (ADR 0097)', () => {
    const pedalled = (extra: Partial<TimedMusic> = {}) =>
      scoreToMei(
        notate(
          music([n(72, note('C'), 'rh', 0, 8 * B), n(48, note('C'), 'lh', 0, 8 * B)], {
            pedal: [
              { tick: 0, kind: 'down' },
              { tick: 1.5 * B, kind: 'change' },
              { tick: 6 * B, kind: 'up' },
              { tick: 8 * B, kind: 'down' },
            ],
            ...extra,
          }),
        ),
      )
    const measures = pedalled().match(/<measure [^>]*>.*?<\/measure>/g) ?? []
    expect(measures[0]).toContain('<pedal xml:id="ped-0" staff="2" tstamp="1" dir="down"/>')
    expect(measures[0]).toContain(
      `<pedal xml:id="ped-${1.5 * B}" staff="2" tstamp="2.5" dir="bounce"/>`,
    )
    expect(measures[1]).toContain(`<pedal xml:id="ped-${6 * B}" staff="2" tstamp="3" dir="up"/>`)
    expect(measures[1]).toContain(`<pedal xml:id="ped-${8 * B}" staff="2" tstamp="5" dir="down"/>`)
    const lead = pedalled({
      staves: [{ clef: 'treble' }],
      piano: false,
      notes: [{ ...n(72, note('C'), 'staff', 0, 8 * B), staff: 0 }],
    })
    expect(lead).toContain('<pedal xml:id="ped-0" staff="1" tstamp="1" dir="down"/>')
  })

  it('writes a half or quarter press’s level under its pedal mark, and none for a full press', () => {
    const written = scoreToMei(
      notate(
        music([n(48, note('C'), 'lh', 0, 4 * B)], {
          pedal: [
            { tick: 0, kind: 'down', level: 0.5 },
            { tick: 2 * B, kind: 'change', level: 0.25 },
            { tick: 3 * B, kind: 'change' },
            { tick: 4 * B, kind: 'up' },
          ],
        }),
      ),
    )
    expect(written).toContain(
      '<dir staff="2" tstamp="1" place="below" ho="-4" vo="-4"><rend fontsize="small">½</rend></dir>',
    )
    expect(written).toContain(
      '<dir staff="2" tstamp="3" place="below" ho="-4" vo="-4"><rend fontsize="small">¼</rend></dir>',
    )
    expect(written.match(/<rend fontsize="small">[¼½¾]<\/rend>/g)).toHaveLength(2)
  })

  it('writes an articulation on its note, a hairpin to where it ends and an octave line over its notes', () => {
    const written = scoreToMei(
      plain([
        c(0, { articulations: ['staccato'], hairpin: 'cresc', octave: '8va' }),
        c(B, { octave: '8va' }),
        c(2 * B, { hairpin: 'end' }),
      ]),
    )
    expect(written).toMatch(
      /<note xml:id="n-treble-0-1-0"[^>]*><artic xml:id="k-treble-0-1-staccato" artic="stacc"\/><\/note>/,
    )
    expect(written).toContain(
      '<hairpin xml:id="k-treble-0-1-hairpin" staff="1" form="cres" startid="#n-treble-0-1-0" endid="#n-treble-10080-1-0"/>',
    )
    expect(written).toMatch(
      /<octave xml:id="k-treble-0-1-octave" staff="1" startid="#n-treble-0-1-0" endid="#n-treble-5040-1-0" dis="8" dis.place="above"\/>/,
    )
  })

  it('writes an octave line in the measure it starts in, where it ends in a later one', () => {
    const written = scoreToMei(
      plain([c(3 * B, { octave: '8va' }), c(4 * B, { octave: '8va' }), c(5 * B)]),
    )
    const measures = written.match(/<measure [^>]*>.*?<\/measure>/g) ?? []
    expect(measures[0]).toContain(
      '<octave xml:id="k-treble-15120-1-octave" staff="1" startid="#n-treble-15120-1-0" endid="#n-treble-20160-1-0"',
    )
    expect(measures[1]).not.toContain('<octave')
  })

  it('writes Flat’s other marks: 15ma, a glissando, portato, a breath, a caesura, an inverted turn, a tremolo’s strokes, an accent’s dynamic', () => {
    const written = scoreToMei(
      plain([
        c(0, { octave: '15ma', glissando: true, articulations: ['portato', 'breath'] }),
        c(B, { octave: '15ma', ornament: 'inverted-turn', dynamic: 'sfz' }),
        c(2 * B, { ornament: 'tremolo-2', articulations: ['caesura'] }),
      ]),
    )
    expect(written).toMatch(/dis="15" dis.place="above"/)
    expect(written).toContain(
      '<gliss xml:id="k-treble-0-1-glissando" staff="1" startid="#n-treble-0-1-0" endid="#n-treble-5040-1-0"/>',
    )
    expect(written).toContain('<artic xml:id="k-treble-0-1-portato" artic="ten-stacc"/>')
    expect(written).toContain('<breath xml:id="k-treble-0-1-breath" staff="1" tstamp="2"/>')
    expect(written).toContain('<caesura xml:id="k-treble-10080-1-caesura" staff="1" tstamp="4"/>')
    expect(written).toContain(
      '<turn staff="1" xml:id="k-treble-5040-1-ornament" startid="#n-treble-5040-1-0" form="lower"/>',
    )
    expect(written).toMatch(/<note xml:id="n-treble-10080-1-0"[^>]*stem\.mod="2slash"/)
    expect(written).toMatch(/<dynam[^>]*>sfz<\/dynam>/)
  })

  it('writes a tempo mark mid-song, a swing mark, a Roman numeral under the staff and free text over it', () => {
    const written = scoreToMei(
      plain([
        c(0, { numeral: 'V7/ii', text: 'con <brio>' }),
        c(B, { tempo: 120, swing: 'eighths' }),
      ]),
    )
    expect(written).toMatch(
      /<tempo xml:id="k-treble-5040-1-tempo" staff="1" startid="#n-treble-5040-1-0" mm="120" mm\.unit="4" place="above">\u{1D15F} = 120<\/tempo>/u,
    )
    expect(written).toContain('Swing \u{1D160}\u{1D160}')
    expect(written).toContain(
      '<harm xml:id="k-treble-0-1-numeral" staff="1" startid="#n-treble-0-1-0" place="below">V7/ii</harm>',
    )
    expect(written).toContain(
      '<dir xml:id="k-treble-0-1-text" staff="1" startid="#n-treble-0-1-0" place="above">con &lt;brio&gt;</dir>',
    )
  })

  it('writes a step’s name halfway to the next note (A43)', () => {
    const written = scoreToMei(plain([c(0, { step: 'W' }), c(B)]))
    expect(written).toContain(
      '<dir staff="1" tstamp="1.5" place="below"><rend fontsize="small">W</rend></dir>',
    )
  })

  it('writes an acciaccatura slashed and an appoggiatura unslashed before their notes', () => {
    const grace = { midi: midi(62), spelled: note('D') }
    const written = scoreToMei(
      plain([c(0, { grace: [grace] }), c(B, { grace: [{ ...grace, appoggiatura: true }] })]),
    )
    expect(written).toContain(
      '<note xml:id="g-treble-0-1-0" grace="unacc" dur="8" stem.mod="1slash" pname="d"',
    )
    expect(written).toContain(`<note xml:id="g-treble-${B}-1-0" grace="acc" dur="8" pname="d"`)
  })

  it('writes fingers only where asked, and only the staves asked for', () => {
    const score = plain([c(0, undefined, 3), { ...n(48, note('C'), 'lh', 0, B) }])
    expect(scoreToMei(score)).not.toContain('<fing')
    expect(scoreToMei(score, { fingers: true })).toContain(
      '<fing xml:id="k-treble-0-1-finger0" startid="#n-treble-0-1-0" place="above">3</fing>',
    )
    const bass = scoreToMei(score, { staves: ['bass'] })
    expect(bass).toMatch(/<staffDef n="1"[^>]*clef\.shape="F"/)
    expect(bass).not.toContain('n-treble')
    expect(bass).not.toContain('symbol="brace"')
  })

  it('names the staves drawn at the first line’s head: each single staff’s, the piano’s over its brace (ADR 0114, 0097)', () => {
    const score = notate(
      music(
        [
          c(0),
          { ...n(76, note('E'), 'staff', 0, B), staff: 0 },
          { ...n(43, note('G'), 'staff', 0, B), staff: 1 },
          n(48, note('C'), 'lh', 0, B),
        ],
        { chords: [], staves: [{ clef: 'treble' }, { clef: 'bass' }] },
      ),
    )
    const labels = {
      staff0: { text: 'Voice' },
      staff1: { text: 'Staff 2', placeholder: true },
      piano: { text: 'Piano' },
    } as const
    const named = scoreToMei(score, { labels })
    expect(named).toMatch(
      /<staffDef n="1"[^>]*clef\.shape="G"[^>]*>\s*<label><rend fontsize="small">Voice<\/rend><\/label>\s*<\/staffDef>/,
    )
    expect(named).toMatch(
      /<staffDef n="2"[^>]*clef\.shape="F"[^>]*>\s*<label><rend fontsize="small" fontstyle="italic">Staff 2<\/rend><\/label>/,
    )
    expect(named).toMatch(
      /<staffGrp symbol="brace" bar\.thru="true">\s*<label><rend fontsize="small">Piano<\/rend><\/label>\s*<staffDef n="3"/,
    )
    const bass = scoreToMei(score, { labels, staves: ['bass'] })
    expect(bass).not.toContain('Voice')
    expect(bass).toMatch(/<staffDef n="1"[^>]*>\s*<label><rend fontsize="small">Piano</)
    expect(scoreToMei(score)).not.toContain('<label')
    expect(scoreToMei(score, { labels: { piano: { text: 'A & B' } } })).toContain('A &amp; B')
  })

  it('writes a blank staff’s rests as hidden ones, each named by its staff and tick', () => {
    const tune = scoreToMei(
      notate(music([c(0)], { chords: [], bars: [{ startTick: 0, beats: 4, blank: ['bass'] }] })),
    )
    expect(tune).toMatch(/<rest xml:id="h-bass-0-1" dur="1" type="hidden"\/>/)
  })

  it('marks a beam whose ends were raised, for the drawing to tilt', () => {
    const eighths = [0, 0.5 * B, B, 1.5 * B].map((tick, i) =>
      c(tick, i === 0 ? { offsets: { beamHead: 2, beamTail: -1 } } : undefined),
    )
    const written = scoreToMei(plain(eighths.map((e) => ({ ...e, durationTicks: 0.5 * B }))))
    expect(written).toContain('<beam xml:id="lift-2_-1-')
  })

  it('beams eighths by the meter, as LilyPond: four to the half bar in 4/4 (ADR 0087)', () => {
    const eighths = [0, 0.5 * B, B, 1.5 * B].map((tick) => c(tick))
    const written = scoreToMei(plain(eighths.map((e) => ({ ...e, durationTicks: 0.5 * B }))))
    expect(written.match(/<beam>/g)).toHaveLength(1)
    expect(written).toMatch(/<beam>(<note[^>]*\/>){4}<\/beam>/)
  })

  it('writes each beat of triplets as its own tuplet, its eighths beamed', () => {
    const triplets = [0, B / 3, (2 * B) / 3, B, (4 * B) / 3, (5 * B) / 3].map((tick) => ({
      ...c(tick),
      durationTicks: B / 3,
    }))
    const written = scoreToMei(plain(triplets))
    expect(
      written.match(
        /<tuplet xml:id="tu-treble-0-\d+-3" num="3" numbase="2"><beam>(<note[^>]*\/>){3}<\/beam><\/tuplet>/g,
      ),
    ).toHaveLength(2)
  })

  it('hides one tuplet’s number or bracket, the next as the layout has it', () => {
    const triplets = [0, B / 3, (2 * B) / 3, B, (4 * B) / 3, (5 * B) / 3].map((tick) => ({
      ...c(tick),
      durationTicks: B / 3,
      ...(tick === 0
        ? { marks: { tupletNoNumber: true as const, tupletNoBracket: true as const } }
        : {}),
    }))
    const written = scoreToMei(plain(triplets))
    expect(written.match(/num\.visible="false" bracket\.visible="false"/g)).toHaveLength(1)
  })

  it('writes five eighths in the time of three as a 5:3 tuplet, its ratio shown, as Dorico (N3.6)', () => {
    const fifth = (3 * B) / 10
    const quintuplet = [0, 1, 2, 3, 4].map((at) => ({
      ...c(at * fifth),
      durationTicks: fifth,
      ...(at === 0 ? { marks: { ratio: { num: 5, numbase: 3, unit: 8 } } } : {}),
    }))
    const written = scoreToMei(plain(quintuplet))
    expect(written).toMatch(
      /<tuplet xml:id="tu-treble-0-0-5" num="5" numbase="3" num\.format="ratio"><beam>(<note[^>]*dur="8"[^>]*\/>){5}<\/beam><\/tuplet>/,
    )
  })

  it('writes four eighths in the time of three, which alone would read as dotted sixteenths (N3.6)', () => {
    const quarter = (3 * B) / 8
    const marked = [0, 1, 2, 3].map((at) => ({
      ...c(at * quarter),
      durationTicks: quarter,
      ...(at === 0 ? { marks: { ratio: { num: 4, numbase: 3, unit: 8 } } } : {}),
    }))
    expect(scoreToMei(plain(marked))).toMatch(
      /<tuplet [^>]*num="4" numbase="3" num\.format="ratio">/,
    )
    const unmarked = marked.map(({ marks: _marks, ...rest }) => rest)
    expect(scoreToMei(plain(unmarked))).not.toContain('<tuplet')
  })

  it('keeps the usual base unlabelled: a marked 3:2 reads as an ordinary triplet', () => {
    const triplets = [0, B / 3, (2 * B) / 3].map((tick) => ({
      ...c(tick),
      durationTicks: B / 3,
      ...(tick === 0 ? { marks: { ratio: { num: 3, numbase: 2, unit: 8 } } } : {}),
    }))
    const written = scoreToMei(plain(triplets))
    expect(written).toMatch(/<tuplet [^>]*num="3" numbase="2">/)
    expect(written).not.toContain('num.format')
  })

  it('prints no time signature where the music asks, as a question’s staff (A41)', () => {
    const question = notate(music([c(0)], { chords: [], timeHidden: true }))
    expect(question.timeHidden).toBe(true)
    expect(scoreToMei(question)).toMatch(/<scoreDef [^>]*meter\.visible="false"/)
    expect(scoreToMei(plain([c(0)]))).not.toContain('meter.visible')
  })

  it('prints 4/4 as common time where the music asks, and any other meter by its figures (ADR 0114)', () => {
    const common = notate(music([c(0)], { chords: [], timeSymbol: true }))
    expect(common.timeSymbol).toBe(true)
    expect(scoreToMei(common)).toMatch(
      /<scoreDef meter\.count="4" meter\.unit="4" meter\.sym="common"/,
    )
    expect(scoreToMei(plain([c(0)]))).not.toContain('meter.sym')
    const waltz = notate(
      music([c(0)], {
        chords: [],
        meter: '3/4',
        timeSymbol: true,
        bars: [{ startTick: 0, beats: 3 }],
      }),
    )
    expect(scoreToMei(waltz)).not.toContain('meter.sym')
    const changed = notate(
      music([c(0)], {
        chords: [],
        timeSymbol: true,
        bars: [
          { startTick: 0, beats: 3, meter: '3/4' },
          { startTick: 3 * B, beats: 4 },
        ],
      }),
    )
    expect(scoreToMei(changed)).toMatch(
      /<scoreDef meter\.count="4" meter\.unit="4" meter\.sym="common"\/>/,
    )
  })

  it('writes every clef by its sign, line and octave, its notes as they sound (ADR 0114)', () => {
    const inClef = (clef: Clef) =>
      scoreToMei(
        notate(
          music([{ ...n(60, note('C'), 'staff', 0, B), staff: 0 }], {
            chords: [],
            staves: [{ clef }],
          }),
        ),
      )
    expect(inClef('alto')).toMatch(/<staffDef n="1"[^>]*clef\.shape="C" clef\.line="3"/)
    expect(inClef('tenor')).toMatch(/clef\.shape="C" clef\.line="4"/)
    expect(inClef('subbass')).toMatch(/clef\.shape="F" clef\.line="5"/)
    const low = inClef('treble-8vb')
    expect(low).toMatch(/clef\.shape="G" clef\.line="2" clef\.dis="8" clef\.dis\.place="below"/)
    expect(low).toMatch(/<note xml:id="n-staff0-0-1-0" pname="c" oct="4"/)
    const high = inClef('bass-15ma')
    expect(high).toMatch(/clef\.dis="15" clef\.dis\.place="above"/)
    expect(high).toMatch(/<note xml:id="n-staff0-0-1-0" pname="c" oct="4"/)
    expect(inClef('alto')).toMatch(/<note xml:id="n-staff0-0-1-0" pname="c" oct="4"/)
  })

  it('marks the tempo in its own unit where it has one, else the meter’s beat (ADR 0114)', () => {
    const eighths = scoreToMei(notate(music([c(0)], { tempoUnit: '8' })))
    expect(eighths).toMatch(/<tempo [^>]*mm="168" mm\.unit="8" place="above">\u{1D160} = 168</u)
    const dotted = scoreToMei(notate(music([c(0)], { tempoUnit: '4.' })))
    expect(dotted).toMatch(/mm="56" mm\.unit="4" mm\.dots="1"/)
    const halves = scoreToMei(notate(music([c(0)], { meter: '2/2', tempoUnit: '2' })))
    expect(halves).toMatch(/mm="42" mm\.unit="2"/)
  })

  it('prints 2/2 as cut time where the music asks, else as its figures (ADR 0114)', () => {
    const cut = (timeSymbol: boolean) =>
      scoreToMei(
        notate(
          music([c(0)], {
            chords: [],
            meter: '2/2',
            ...(timeSymbol ? { timeSymbol: true as const } : {}),
          }),
        ),
      )
    expect(cut(true)).toMatch(/<scoreDef meter\.count="2" meter\.unit="2" meter\.sym="cut"/)
    expect(cut(false)).toMatch(/<scoreDef meter\.count="2" meter\.unit="2"/)
    expect(cut(false)).not.toContain('meter.sym')
  })

  it('writes every meter of one to sixteen over a whole to a sixteenth by its figures (R31-E)', () => {
    for (const meter of METERS) {
      const { count, unit } = meterParts(meter)
      const beats = beatsPerBar(meter)
      const mei = scoreToMei(
        notate(
          music([], {
            chords: [],
            meter,
            bars: [
              { startTick: 0, beats },
              { startTick: beatsToTicks(beats), beats, barline: 'final' },
            ],
          }),
        ),
      )
      expect(mei, meter).toMatch(
        new RegExp(`<scoreDef meter\\.count="${count}" meter\\.unit="${unit}"`),
      )
      expect(mei, meter).not.toContain('meter.sym')
    }
  })

  it('hides the time on a line that goes on in it, and shows it where it changes', () => {
    const score = plain([c(0)])
    expect(scoreToMei(score, { timeBefore: { count: 4, unit: 4 } })).toContain(
      'meter.visible="false"',
    )
    expect(scoreToMei(score, { timeBefore: { count: 3, unit: 4 } })).not.toContain('meter.visible')
  })

  describe('a courtesy signature at the line’s end, as LilyPond prints one before a change', () => {
    const score = plain([c(0)])
    const last = score.measures.at(-1)!
    const courtesy = (written: string) =>
      written.match(/<\/measure><pb\/>(<scoreDef[^]*?)<measure xml:id="m-next"/)?.[1]

    it('ends the line with the key and time the next line starts in', () => {
      const written = scoreToMei(score, {
        next: { time: { count: 3, unit: 4 }, key: { tonic: note('D'), minor: false } },
      })
      expect(courtesy(written)).toBe('<scoreDef meter.count="3" meter.unit="4" key.sig="2s"/>')
      expect(written).toMatch(
        /<measure xml:id="m-next"[^>]*>(<staff n="\d"><layer n="1"><mSpace\/><\/layer><\/staff>)+<\/measure><\/section>/,
      )
    })

    it('prints only what changes: the key alone, or the time alone', () => {
      expect(
        courtesy(scoreToMei(score, { next: { ...last, key: { tonic: note('E'), minor: false } } })),
      ).toBe('<scoreDef key.sig="4s"/>')
      expect(courtesy(scoreToMei(score, { next: { ...last, time: { count: 2, unit: 4 } } }))).toBe(
        '<scoreDef meter.count="2" meter.unit="4"/>',
      )
    })

    it('prints the clef a staff changes to', () => {
      expect(courtesy(scoreToMei(score, { next: { ...last, clefs: { treble: 'bass' } } }))).toBe(
        '<scoreDef><staffGrp><staffDef n="1" clef.shape="F" clef.line="4"/></staffGrp></scoreDef>',
      )
    })

    it('writes nothing after the line when the next goes on as it ends', () => {
      const written = scoreToMei(score, { next: last })
      expect(written).not.toContain('m-next')
      expect(written).not.toContain('<pb/>')
    })
  })
})

describe('the words (ADR 0097)', () => {
  const sung = (text: string, hyphen = false, held = 0) => ({ text, hyphen, held })
  const verses = (lyrics: (ReturnType<typeof sung> | null)[][]) =>
    scoreToMei(
      notate(
        music(
          lyrics.map((each, i) => ({
            ...n(72, note('C'), 'staff', i * B, B),
            staff: 0,
            lyrics: each,
          })),
          { staves: [{ clef: 'treble' }] },
        ),
      ),
    )

  it('writes each syllable as a verse of its note, named by its staff, tick and verse, its place in the word and what joins it on', () => {
    const mei = verses([
      [sung('A', true)],
      [sung('ma', true)],
      [sung('zing')],
      [sung('grace', false, 1)],
    ])
    expect(mei).toContain(
      '<verse xml:id="v-staff0-0-1-0" n="1" type="verse-1"><syl wordpos="i" con="d">A</syl></verse>',
    )
    expect(mei).toContain(
      '<verse xml:id="v-staff0-5040-1-0" n="1" type="verse-1"><syl wordpos="m" con="d">ma</syl></verse>',
    )
    expect(mei).toContain(
      '<verse xml:id="v-staff0-10080-1-0" n="1" type="verse-1"><syl wordpos="t">zing</syl></verse>',
    )
    expect(mei).toContain(
      '<verse xml:id="v-staff0-15120-1-0" n="1" type="verse-1"><syl con="u">grace</syl></verse>',
    )
    expect(mei).toMatch(
      /<note xml:id="n-staff0-0-1-0"[^>]*>\s*<verse xml:id="v-staff0-0-1-0" n="1" type="verse-1">/,
    )
  })

  it('numbers the verses, skipping one that sings nothing on the note, and escapes the text', () => {
    const mei = verses([
      [sung('one'), sung('<eins>')],
      [null, sung('zwei')],
    ])
    expect(mei).toContain(
      '<verse xml:id="v-staff0-0-1-0" n="1" type="verse-1"><label>1.</label><syl>one</syl></verse><verse xml:id="v-staff0-0-1-1" n="2" type="verse-2"><label>2.</label><syl>&lt;eins&gt;</syl></verse>',
    )
    expect(mei).toContain(
      '<note xml:id="n-staff0-5040-1-0" pname="c" oct="5" dur="4"><verse xml:id="v-staff0-5040-1-1" n="2" type="verse-2"><syl>zwei</syl></verse></note>',
    )
  })

  it('labels only the first syllable of each verse, and a lone verse not at all', () => {
    expect(
      verses([
        [sung('one'), sung('eins')],
        [sung('two'), sung('zwei')],
      ]).match(/<label>/g),
    ).toHaveLength(2)
    expect(verses([[sung('one')], [sung('two')]])).not.toContain('<label>')
  })

  it('writes a chord’s syllables inside the chord', () => {
    const mei = scoreToMei(
      notate(
        music([
          { ...n(72, note('C'), 'rh', 0, 4 * B), lyrics: [sung('one')] },
          n(76, note('E'), 'rh', 0, 4 * B),
        ]),
      ),
    )
    expect(mei).toMatch(
      /<chord xml:id="c-treble-0-1"[^>]*>(<note [^>]*\/>){2}<verse xml:id="v-treble-0-1-0" n="1" type="verse-1"><syl>one<\/syl><\/verse><\/chord>/,
    )
  })
})
