import { describe, expect, it } from 'vitest'
import { note } from '@/shared/lib/music'
import { draftOf, form, shape, staffNotes } from '../testing/test-draft'
import { setKey, setTempo, setTempoMark, transpose } from './settings'

describe('the song’s settings', () => {
  const draft = draftOf({
    key: 'C',
    sections: [{ kind: 'verse', lines: ['C G7/B'] }],
    staves: [{ notes: 'E4/4 | D4/4' }],
    hands: { lh: 'C3/4 | r/4' },
  })

  it('moves the music to a new tonic by the interval between them, letters kept', () => {
    const moved = setKey(draft, { tonic: note('E', -1), minor: false })
    expect(moved.key).toEqual({ tonic: note('E', -1), minor: false })
    expect(form(moved)).toEqual([[['E♭@0', 'B♭7/D@0']]])
    expect(shape(staffNotes(moved))).toEqual(['G4@0/4', 'F4@4/4'])
    expect(shape(moved.hands.lh)).toEqual(['E♭3@0/4'])
  })

  it('moves a section’s own key with the music (ADR 0114)', () => {
    const changing = draftOf({
      key: 'C',
      sections: [
        { kind: 'verse', lines: ['C'] },
        { kind: 'chorus', key: 'Eb', lines: ['Eb'] },
      ],
    })
    const moved = setKey(changing, { tonic: note('D'), minor: false })
    expect(moved.sections.map((section) => section.heading.key)).toEqual([undefined, 'F'])
  })

  it('changes only the key for the other mode of the same tonic', () => {
    const minor = setKey(draft, { tonic: note('C'), minor: true })
    expect(minor.key.minor).toBe(true)
    expect(staffNotes(minor)).toEqual(staffNotes(draft))
    expect(form(minor)).toEqual(form(draft))
  })

  it('sets the tempo within 20 to 300', () => {
    expect(setTempo(draft, 400).tempo).toBe(300)
    expect(setTempo(draft, 72).tempo).toBe(72)
  })

  it('sets the tempo mark in any note, its tempo the song’s beats a minute (ADR 0114)', () => {
    const eighths = setTempoMark(draft, 93, '8')
    expect(eighths).toMatchObject({ tempo: 46.5, tempoUnit: '8' })
    const quarters = setTempoMark(eighths, 100, '4')
    expect(quarters.tempo).toBe(100)
    expect(quarters).not.toHaveProperty('tempoUnit')
    expect(setTempoMark(draft, 700, '8').tempo).toBe(300)
    expect(setTempoMark(quarters, 100, '4')).toBe(quarters)
  })

  it('prints the tempo mark’s words, kept until taken off (A34)', () => {
    const allegro = setTempoMark(draft, 132, '4', ' Allegro ')
    expect(allegro).toMatchObject({ tempo: 132, tempoText: 'Allegro' })
    expect(setTempoMark(allegro, 120, '4').tempoText).toBe('Allegro')
    expect(setTempoMark(allegro, 120, '4', null)).not.toHaveProperty('tempoText')
  })

  it('sets a tempo range’s upper value in the mark’s note, kept above the tempo until cleared', () => {
    const range = setTempoMark(draft, 120, '4', null, 132)
    expect(range).toMatchObject({ tempo: 120, tempoTo: 132 })
    expect(setTempoMark(range, 120, '4')).toBe(range)
    expect(setTempoMark(range, 112, '4').tempoTo).toBe(132)
    expect(setTempoMark(range, 140, '4')).not.toHaveProperty('tempoTo')
    expect(setTempoMark(range, 120, '4', null, null)).not.toHaveProperty('tempoTo')
    expect(setTempoMark(draft, 120, '4', null, 120)).not.toHaveProperty('tempoTo')
    expect(setTempoMark(draft, 93, '8', null, 99)).toMatchObject({ tempo: 46.5, tempoTo: 49.5 })
    expect(setTempo(range, 140)).not.toHaveProperty('tempoTo')
    expect(setTempo(range, 100).tempoTo).toBe(132)
  })
})

describe('transpose (ADR 0115)', () => {
  const draft = draftOf({
    key: 'C',
    sections: [{ kind: 'verse', lines: ['C G7/B'] }],
    staves: [{ notes: 'E4/4 | D4/4' }],
    hands: { lh: 'C3/4 | r/4' },
  })

  it('moves the key, the chords and the notes by semitones, the key spelled by its simplest signature', () => {
    const moved = transpose(draft, 3, { key: true, chords: true })
    expect(moved).toEqual(setKey(draft, { tonic: note('E', -1), minor: false }))
    expect(transpose(draft, 6, { key: true, chords: true }).key).toEqual({
      tonic: note('F', 1),
      minor: false,
    })
  })

  it('leaves the chord symbols as they are, the notes moved, without Apply to chords', () => {
    const moved = transpose(draft, 3, { key: true, chords: false })
    expect(form(moved)).toEqual(form(draft))
    expect(shape(staffNotes(moved))).toEqual(['G4@0/4', 'F4@4/4'])
  })

  it('keeps the key signature, the notes and chords moved, without Apply to key', () => {
    const moved = transpose(draft, 2, { key: false, chords: true })
    expect(moved.key).toEqual(draft.key)
    expect(form(moved)).toEqual([[['D@0', 'A7/C#@0']]])
    expect(shape(staffNotes(moved))).toEqual(['F#4@0/4', 'E4@4/4'])
  })

  it('moves the notes alone with neither applied, and nothing by no semitone', () => {
    const moved = transpose(draft, 2, { key: false, chords: false })
    expect(moved.key).toEqual(draft.key)
    expect(form(moved)).toEqual(form(draft))
    expect(shape(moved.hands.lh)).toEqual(['D3@0/4'])
    expect(transpose(draft, 0, { key: true, chords: true })).toBe(draft)
  })
})
