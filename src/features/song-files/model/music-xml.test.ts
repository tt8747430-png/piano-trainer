import { describe, expect, it } from 'vitest'
import {
  isDegreePiece,
  musicOf,
  PIECES,
  readSharedSong,
  versionableEntry,
  type ChartPiece,
  type PieceMusic,
} from '@/entities/piece'
import { readDraft, writeDraft } from '@/features/score-editor'
import { mscxToMusicXml, musicXmlToMscx } from '@/shared/lib/musicxml'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const NAMES: SongFileNames = { title: 'Song', headings: [], staffNames: [], piano: 'Piano' }

/** Music as the editor writes it and a save reads it. */
const written = (music: PieceMusic) =>
  readSharedSong({ ...writeDraft(readDraft(music)), title: 'Song' })?.music

const chartOf = (id: string) => versionableEntry(id) as ChartPiece

/** The names a song's file is given, as the export gives them: the score's own credits. */
const namesOf = ({ header }: PieceMusic): SongFileNames => ({
  ...NAMES,
  ...(header?.composer ? { composer: header.composer } : {}),
  ...(header?.lyricist ? { lyricist: header.lyricist } : {}),
  ...(header?.arranger ? { arranger: header.arranger } : {}),
  ...(header?.translator ? { translator: header.translator } : {}),
  ...(header?.copyright ? { rights: header.copyright } : {}),
  ...(header?.source ? { source: header.source } : {}),
})

/** A song with every mark, barline, change and staff a song's music holds. */
const RICH: PieceMusic = {
  key: 'F',
  meter: '4/4',
  timeSymbol: true,
  tempo: 72,
  tempoUnit: '8',
  pattern: 'r2',
  sections: [
    { kind: 'verse', n: 2, lines: ['|: F C7 [1 F :|', '[2 F Bb:t1 ||'] },
    {
      kind: 'chorus',
      last: true,
      detail: { en: 'and ending', ru: 'и окончание' },
      key: 'D',
      meter: '3/4',
      lines: ['Segno D A7-Em@1 ToCoda', 'D DS.Coda', 'Coda D |.'],
    },
  ],
  staves: [
    { name: 'Flute', notes: 'C5/2 D5/2 E5/1 F5/1 G5/2' },
    { name: 'Cello', clef: 'bass', notes: 'F2/4 C3/4' },
  ],
  lyrics: ['Hal- le- lu-_ jah', 'Sing ~ out'],
  // Between notes, at a bar's head, over a change of time and after the last note (ADR 0097).
  pedal: 'down@0 up@3.5 down@4 change@6 change@14.5 up@20 down@23 up@32',
  hands: {
    rh: [
      'F4^1/1[pp,(] G4/1 A4/1[)] C5/1[stacc,acc]',
      'C5+E5/2[arp,cresc] G5/1:3 A5/1:3 Bb5/1:3 C6/1[/hairpin,8va]',
      'F5/4[ferm,f,tr]',
      'F5/2[gr:G5,mord] E5/1[dolce] D5/1',
      'C5/4[ff]',
      'D5/3[mf,lmord]',
      'C#5/2[turn,ten] E5/1[marc]',
      'D5/1.5[staccatiss] E5/.5 F#5/1',
      'D5/3[trem3,rit]',
    ].join(' | '),
    lh: [
      'F2/4 A3+C4/1@2 A3+C4/1 A3+C4/1',
      'clef:treble C4/4',
      'clef:bass C3/2.5 r/1.5',
      'Bb2/4[8vb]',
      'F2/4',
      'D3/3',
      'A2/3',
      'D3/1 A2/1 D3/1',
      'D2/3',
    ].join(' | '),
  },
}

describe('a song’s MusicXML, exported then imported', () => {
  it('keeps every mark, barline, change, staff and word a song holds', () => {
    const xml = musicXmlOf(RICH, { ...NAMES, staffNames: ['Flute', 'Cello'] })
    // The pedal as directions on the lowest staff, by an offset where it is between notes.
    expect(xml).toContain('<pedal type="change" line="yes"/>')
    expect(xml).toMatch(
      /<pedal type="stop" line="yes"\/><\/direction-type><offset>\d+<\/offset><staff>2<\/staff>/,
    )
    const back = songOfMusicXml(xml, 'x.musicxml')
    expect(back.leftOut).toEqual({})
    expect(back.song.music).toEqual(written(RICH))
  })

  it('keeps Flat’s repeat ×N, endings to the 4th, a page break, bar repeats and a multi-bar rest', () => {
    const marked: PieceMusic = {
      key: 'C',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [
        {
          kind: 'verse',
          lines: ['|: C [1 F :| [2 G :| [3 A :|x4 [4 G', 'Page C % C F G %% F G Rest2 _ _ C |.'],
        },
      ],
    }
    const xml = musicXmlOf(marked, NAMES)
    expect(xml).toContain('<print new-page="yes"/>')
    expect(xml).toContain('<measure-repeat type="start">2</measure-repeat>')
    expect(xml).toContain('<multiple-rest>2</multiple-rest>')
    // A bar of no chord (ADR 0114) says so: N.C., MusicXML's harmony of no kind.
    expect(xml).toContain('<kind text="N.C.">none</kind>')
    const back = songOfMusicXml(xml, 'x.musicxml')
    expect(back.leftOut).toEqual({})
    expect(back.song.music).toEqual(written(marked))
  })

  it('keeps a two-note tremolo as MusicXML’s tremolo start and stop', () => {
    const tremolo: PieceMusic = {
      key: 'C',
      meter: '4/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['C'] }],
      hands: { rh: 'C5/1[ftrem2] E5/1 G5/2', lh: 'C3/4' },
    }
    const xml = musicXmlOf(tremolo, NAMES)
    expect(xml).toContain('<tremolo type="start">2</tremolo>')
    expect(xml).toContain('<tremolo type="stop">2</tremolo>')
    const back = songOfMusicXml(xml, 'x.musicxml')
    expect(back.leftOut).toEqual({})
    expect(back.song.music).toEqual(written(tremolo))
  })

  it('writes and reads composer, lyricist, arranger, translator, rights and source (A28)', () => {
    const xml = musicXmlOf(RICH, {
      ...NAMES,
      composer: 'Clara Schumann',
      lyricist: 'Heine',
      arranger: 'A. Learner',
      translator: 'B. Translator',
      rights: '© 2026 A. Learner',
      source: 'Lieder, Op. 13',
    })
    expect(xml).toContain('<creator type="arranger">A. Learner</creator>')
    expect(xml).toContain('<rights>© 2026 A. Learner</rights>')
    expect(songOfMusicXml(xml, 'x').song.music.header).toEqual({
      composer: 'Clara Schumann',
      lyricist: 'Heine',
      arranger: 'A. Learner',
      translator: 'B. Translator',
      copyright: '© 2026 A. Learner',
      source: 'Lieder, Op. 13',
    })
  })

  it('keeps a lead sheet’s piano, not printed', () => {
    const lead: PieceMusic = { ...RICH, leadSheet: true }
    const xml = musicXmlOf(lead, { ...NAMES, staffNames: ['Flute', 'Cello'] })
    expect(xml).toContain('<staff-details number="1" print-object="no"/>')
    expect(songOfMusicXml(xml, 'x').song.music).toEqual(written(lead))
  })

  it('writes the Layout’s page and staff size as the file’s defaults (A40)', () => {
    const laid: PieceMusic = {
      ...RICH,
      layout: { pageSize: 'a3', orientation: 'landscape', staffSize: 8 },
    }
    const xml = musicXmlOf(laid, NAMES)
    expect(xml).toContain('<scaling><millimeters>8</millimeters><tenths>40</tenths></scaling>')
    expect(xml).toContain('<page-height>1485</page-height><page-width>2100</page-width>')
    expect(xml).toContain('<left-margin>75</left-margin>')
    expect(musicXmlOf(RICH, NAMES)).not.toContain('<defaults>')
  })

  it('keeps a pickup', () => {
    const pickup: PieceMusic = {
      key: 'G',
      meter: '3/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['D@1 G D'] }],
      hands: { rh: 'D4/1 | G4/3 | F#4/2 A4/1', lh: 'r/1 | G2/3 | D3/3' },
    }
    const xml = musicXmlOf(pickup, NAMES)
    expect(xml).toContain('<measure number="0" implicit="yes">')
    expect(songOfMusicXml(xml, 'x').song.music).toEqual(written(pickup))
  })

  it('gives the same song for every piece in the catalog', () => {
    const differ: string[] = []
    for (const piece of PIECES) {
      const music = musicOf(isDegreePiece(piece) ? chartOf(piece.id) : piece)
      const back = songOfMusicXml(musicXmlOf(music, namesOf(music)), 'x.musicxml').song.music
      try {
        expect(back).toEqual(written(music))
      } catch {
        differ.push(piece.id)
      }
    }
    expect(differ).toEqual([])
    // Every piece read, written, exported and read back: long on a busy machine.
  }, 120_000)
})

describe('a song’s MuseScore file, exported then imported', () => {
  /** A song through MuseScore's score (.mscx): its MusicXML written as one and read back. */
  const throughMuseScore = (music: PieceMusic, names = namesOf(music)) =>
    songOfMusicXml(mscxToMusicXml(musicXmlToMscx(musicXmlOf(music, names))), 'x.mscz')

  it('keeps every mark, barline, change, staff and word a song holds', () => {
    const back = throughMuseScore(RICH, { ...namesOf(RICH), staffNames: ['Flute', 'Cello'] })
    expect(back.leftOut).toEqual({})
    expect(back.song.music).toEqual(written(RICH))
  })

  it('keeps a pickup', () => {
    const pickup: PieceMusic = {
      key: 'G',
      meter: '3/4',
      tempo: 90,
      pattern: 'r1',
      sections: [{ kind: 'verse', lines: ['D@1 G D'] }],
      hands: { rh: 'D4/1 | G4/3 | F#4/2 A4/1', lh: 'r/1 | G2/3 | D3/3' },
    }
    expect(throughMuseScore(pickup).song.music).toEqual(written(pickup))
  })

  it('gives the same notes, words and marks for every piece in the catalog', () => {
    const differ: string[] = []
    for (const piece of PIECES) {
      const music = musicOf(isDegreePiece(piece) ? chartOf(piece.id) : piece)
      // A pedal pressed again while it is down has no mark of its own in MuseScore: it is a change.
      const { pedal: _back, ...back } = throughMuseScore(music).song.music
      const { pedal: _written, ...expected } = written(music) ?? music
      try {
        expect(back).toEqual(expected)
      } catch {
        differ.push(piece.id)
      }
    }
    expect(differ).toEqual([])
  }, 120_000)
})
