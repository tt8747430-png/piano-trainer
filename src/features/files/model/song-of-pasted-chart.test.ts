import { describe, expect, it } from 'vitest'
import { readDraft } from '@/entities/piece'
import { readPastedChart } from '@/shared/lib/arrangement'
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

const sung = (text: string) =>
  readDraft(made(text).song.music)
    .hands.rh.flatMap((n) => n.lyrics ?? [])
    .flatMap((syllable) => (syllable ? [syllable.text.replaceAll('\u00a0', ' ')] : []))

describe('songOfPastedChart', () => {
  it('moves a capo chart to the pitch it sounds at, key and chords', () => {
    const { key, song } = made(GRACE)
    expect(song.music.key).toBe('A')
    expect(key.tonic).toMatchObject({ letter: 'A', accidental: 0 })
    expect(song.music.sections[1]?.lines).toEqual(['A A7 D A', 'A E', 'E'])
  })

  it('takes the key from key:, else the one the chords fit', () => {
    expect(made('key: Em\nG  D\nla la').song.music.key).toBe('Em')
    expect(made('Am   Dm   E7   Am\nla   la   la   la').song.music.key).toBe('Am')
    expect(made('G  C  G  G7  C  G  D\nla la la la la la la').song.music.key).toBe('G')
  })

  it('writes a section’s x3 and a line’s x2 as repeats', () => {
    const { sections } = made(GRACE).song.music
    expect(sections[0]?.lines).toEqual(['|: A D A E :|'])
    expect(sections[2]?.lines).toEqual(['|: D A :|x3'])
  })

  it('keeps every word, sung on the chord over it', () => {
    const { sections } = made(GRACE).song.music
    expect(sections[1]?.words).toEqual([
      ['Amazing', 'grace, how', 'sweet the', 'sound'],
      ['That saved a wretch', 'like me'],
      ['Was blind, but now I see'],
    ])
    expect(sections[0]?.words).toBeUndefined()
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
    expect(made(GRACE).song.music.sections.map((section) => section.kind)).toEqual([
      'intro',
      'verse',
      'chorus',
    ])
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
