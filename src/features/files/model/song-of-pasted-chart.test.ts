import { describe, expect, it } from 'vitest'
import { markedSections, readDraft } from '@/entities/piece'
import { readPastedChart } from '@piano/music/arrangement'
import { sectionHead, songOfPastedChart, soundingShift } from './song-of-pasted-chart'

const GRACE = `title: Amazing Grace
artist: John Newton
capo: 2

[Intro]
G    C    G    D    x2

[Verse 1]
G       G7         C         G
Amazing grace, how sweet the sound
G                   D
That saved a wretch like me
Was blind, but now I see

[Chorus] x3
C            G
  Praise the Lord
`

const made = (text: string, title = 'Amazing Grace', subtitle: string | null = null) => {
  const song = songOfPastedChart(readPastedChart(text), title, subtitle)
  if (!song) throw new Error('the chart made no song')
  return song
}

const sectionsOf = (text: string) => markedSections(made(text).song.music.lines)

const sung = (text: string) =>
  readDraft(made(text).song.music)
    .hands.rh.flatMap((n) => n.lyrics ?? [])
    .flatMap((syllable) => (syllable ? [syllable.text.replaceAll('\u00a0', ' ')] : []))

describe('songOfPastedChart', () => {
  it('moves a capo chart to the pitch it sounds at, key and chords', () => {
    const { key, song } = made(GRACE)
    expect(song.music.key).toBe('A')
    expect(key.tonic).toMatchObject({ letter: 'A', accidental: 0 })
    expect(markedSections(song.music.lines)[1]?.lines).toEqual([
      '{verse n=1} A "Amazing" A7 "grace, how" D "sweet the" A "sound"',
      'A "That saved a wretch" E "like me"',
      'E "Was blind, but now I see"',
    ])
  })

  it('takes the key from key:, else the one the chords fit', () => {
    expect(made('key: Em\nG  D\nla la').song.music.key).toBe('Em')
    expect(made('Am   Dm   E7   Am\nla   la   la   la').song.music.key).toBe('Am')
    expect(made('G  C  G  G7  C  G  D\nla la la la la la la').song.music.key).toBe('G')
  })

  it.each([
    ['{time: 3/4}\n{tempo: 96}\n[C]La', '3/4', 96],
    ['time: 6/8\ntempo: 72 bpm\nC\nla', '6/8', 72],
    ['{time: slow}\n{tempo: 9000}\n[C]La', '4/4', 80],
    ['[C]La', '4/4', 80],
  ])('%j is in %s at %d', (text, meter, tempo) => {
    expect(made(text).song.music).toMatchObject({ meter, tempo })
  })

  it('marks the key change where a chart moves to a new key', () => {
    const { song } = made('C  F  G  C  D  A7  D  G  D\nla la la la la la la la la')
    expect(song.music.key).toBe('C')
    expect(markedSections(song.music.lines)[0]?.lines[0]).toContain('{key=D} D')
  })

  it('writes a section’s x3 and a line’s x2 as repeats', () => {
    const sections = sectionsOf(GRACE)
    expect(sections[0]?.lines).toEqual(['{intro} |: A D A E :|'])
    expect(sections[2]?.lines).toEqual(['{chorus} |: D "Praise the" A "Lord" :|x3'])
  })

  it('keeps every word, sung on the chord over it', () => {
    expect(sectionsOf(GRACE)[0]?.lines.join(' ')).not.toContain('"')
    expect(sung(GRACE)).toEqual([
      'Amazing',
      'grace, how',
      'sweet the',
      'sound',
      'That saved a wretch',
      'like me',
      'Was blind, but now I see',
      'Praise the',
      'Lord',
    ])
  })

  it('names the sections from their headers', () => {
    expect(sectionsOf(GRACE).map(({ mark }) => mark.kind)).toEqual(['intro', 'verse', 'chorus'])
    expect(sectionHead('Verse 2')).toEqual({ kind: 'verse', n: 2 })
    expect(sectionHead('Chorus 2')).toEqual({ kind: 'chorus', detail: { en: '2', ru: '2' } })
    expect(sectionHead('Припев')).toEqual({ kind: 'chorus' })
    expect(sectionHead('Breakdown')).toEqual({ kind: 'part', label: 'Breakdown' })
  })

  it('keeps the artist and what the chart was written for in the song’s header', () => {
    const { header } = made(GRACE, 'Grace', 'Written for capo 2').song.music
    expect(header).toEqual({ composer: 'John Newton', subtitle: 'Written for capo 2' })
  })

  it('reads a tuning a half or a whole step down', () => {
    expect(soundingShift({ capo: '3', tuning: 'Eb Ab Db Gb Bb Eb' })).toBe(2)
    expect(soundingShift({ tuning: 'whole step down' })).toBe(-2)
    expect(soundingShift({ tuning: 'standard' })).toBe(0)
  })

  it('makes no song while a chord cannot be read', () => {
    expect(songOfPastedChart(readPastedChart('G  H7\nla la'), 'Song', null)).toBeNull()
  })
})
