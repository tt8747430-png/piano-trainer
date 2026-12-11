import { describe, expect, it } from 'vitest'
import { midi, note } from '@/shared/lib/music'
import { readMarks, writeMarks } from './note-marks'

describe('a rolled chord’s direction (A34)', () => {
  it('reads and writes the plain, the upward and the downward arpeggio', () => {
    expect(readMarks('arp')).toEqual({ arpeggio: true })
    expect(readMarks('arp^')).toEqual({ arpeggio: 'up' })
    expect(readMarks('arpv')).toEqual({ arpeggio: 'down' })
    expect(writeMarks({ arpeggio: 'down' })).toBe('arpv')
    expect(writeMarks({ arpeggio: 'up' })).toBe('arp^')
  })
})

describe('readMarks', () => {
  it('reads articulations, which may join, in the order written', () => {
    expect(readMarks('acc,stacc')).toEqual({ articulations: ['accent', 'staccato'] })
    expect(readMarks('ten,marc,ferm,staccatiss')).toEqual({
      articulations: ['tenuto', 'marcato', 'fermata', 'staccatissimo'],
    })
  })

  it('reads an ornament, a roll, slurs, an octave line, a dynamic and a hairpin', () => {
    expect(readMarks('tr,arp,(,8va,mf,cresc')).toEqual({
      ornament: 'trill',
      arpeggio: true,
      slurStart: true,
      octave: '8va',
      dynamic: 'mf',
      hairpin: 'cresc',
    })
    expect(readMarks('),lmord,8vb,/hairpin')).toEqual({
      slurEnd: true,
      ornament: 'lower-mordent',
      octave: '8vb',
      hairpin: 'end',
    })
  })

  it('reads Flat’s other marks: 15ma and 15mb, a glissando, portato, a breath and a caesura, an inverted turn, a tremolo’s strokes', () => {
    expect(readMarks('15ma,gliss')).toEqual({ octave: '15ma', glissando: true })
    expect(readMarks('15mb')).toEqual({ octave: '15mb' })
    expect(readMarks('port,breath')).toEqual({ articulations: ['portato', 'breath'] })
    expect(readMarks('caes,iturn')).toEqual({
      articulations: ['caesura'],
      ornament: 'inverted-turn',
    })
    expect(readMarks('trem1')).toEqual({ ornament: 'tremolo-1' })
    expect(readMarks('trem3')).toEqual({ ornament: 'tremolo-3' })
    expect(readMarks('trem')).toBeNull()
    expect(readMarks('gliss,gliss')).toBeNull()
  })

  it('reads and writes a two-note tremolo of one to three strokes, with an ornament of its own', () => {
    expect(readMarks('ftrem2')).toEqual({ twoNoteTremolo: 2 })
    expect(readMarks('tr,ftrem3')).toEqual({ ornament: 'trill', twoNoteTremolo: 3 })
    expect(writeMarks({ twoNoteTremolo: 1, glissando: true })).toBe('gliss,ftrem1')
    expect(readMarks('ftrem6')).toBeNull()
    expect(readMarks('ftrem1,ftrem2')).toBeNull()
  })

  it('reads a tempo mark, a swing mark, a Roman numeral and free text', () => {
    expect(readMarks('tempo:96,swing8')).toEqual({ tempo: 96, swing: 'eighths' })
    expect(readMarks('swing16')).toEqual({ swing: 'sixteenths' })
    expect(readMarks('straight')).toEqual({ swing: 'straight' })
    expect(readMarks('rn:V7/ii')).toEqual({ numeral: 'V7/ii' })
    expect(readMarks('txt:con%20brio%2C%20ma')).toEqual({ text: 'con brio, ma' })
    expect(readMarks('tempo:0')).toBeNull()
    expect(readMarks('tempo:x')).toBeNull()
    expect(readMarks('rn:Q')).toBeNull()
    expect(readMarks('txt:')).toBeNull()
  })

  it('reads every dynamic Flat has, from ppp to fff and the accents', () => {
    for (const dynamic of [
      'ppp',
      'fff',
      'sfz',
      'sffz',
      'fp',
      'sfp',
      'sfpp',
      'rfz',
      'rf',
      'fz',
      'sf',
      'pf',
    ])
      expect(readMarks(dynamic)).toEqual({ dynamic })
    expect(readMarks('ppp,fff')).toBeNull()
  })

  it('reads an expression written over the note, and no pedal: the pedal is the piece’s own line (ADR 0097)', () => {
    expect(readMarks('dolce')).toEqual({ expression: 'dolce' })
    expect(readMarks('rit,ped')).toBeNull()
    expect(readMarks('atempo,pedch')).toBeNull()
    expect(readMarks('dolce,legato')).toBeNull()
    expect(readMarks('ped,pedup')).toBeNull()
  })

  it('reads grace notes with their pitches as written', () => {
    expect(readMarks('gr:D5+E5')).toEqual({
      grace: [
        { midi: midi(74), spelled: note('D') },
        { midi: midi(76), spelled: note('E') },
      ],
    })
  })

  it('reads an appoggiatura’s grace notes, unslashed, and writes them back so', () => {
    const marks = readMarks('app:D5')
    expect(marks).toEqual({ grace: [{ midi: midi(74), spelled: note('D'), appoggiatura: true }] })
    expect(marks && writeMarks(marks)).toBe('app:D5')
  })

  it.each(['', 'nope', 'tr,mord', 'p,f', '8va,8vb', 'gr:', 'gr:Q5', 'acc,acc', 'cresc,dim'])(
    'reads %j as no marks: unknown, empty or one of a kind twice',
    (text) => {
      expect(readMarks(text)).toBeNull()
    },
  )
})

describe('writeMarks', () => {
  it('writes the new marks as it reads them', () => {
    const text = 'port,caes,iturn,15mb,gliss,sffz'
    expect(writeMarks(readMarks(text) ?? {})).toBe(text)
    const words = 'tempo:72,swing16,rn:ii7,txt:a%20b%5D'
    expect(writeMarks(readMarks(words) ?? {})).toBe(words)
    expect(readMarks(writeMarks({ text: 'a, [b] 100%' }))).toEqual({ text: 'a, [b] 100%' })
  })

  it('writes every kind in one order, which reads back as it was', () => {
    const marks = readMarks('cresc,8va,gr:D5,),tr,acc,stacc,(,p,arp,espress')
    expect(marks && writeMarks(marks)).toBe('acc,stacc,tr,arp,(,),8va,p,cresc,espress,gr:D5')
    expect(readMarks(marks ? writeMarks(marks) : '')).toEqual(marks)
  })
})

describe('a tuplet’s own ratio (N3.6)', () => {
  it('reads and writes five in the time of three eighths, seven in six sixteenths, two in three', () => {
    expect(readMarks('ratio:5:3:8')).toEqual({ ratio: { num: 5, numbase: 3, unit: 8 } })
    expect(readMarks('ratio:7:6:16,acc')).toEqual({
      articulations: ['accent'],
      ratio: { num: 7, numbase: 6, unit: 16 },
    })
    expect(writeMarks({ ratio: { num: 2, numbase: 3, unit: 4 } })).toBe('ratio:2:3:4')
    expect(readMarks(writeMarks({ ratio: { num: 4, numbase: 3, unit: 0.5 } }))).toEqual({
      ratio: { num: 4, numbase: 3, unit: 0.5 },
    })
  })

  it('reads no ratio that is no tuplet, no count past nine and no note value it cannot draw', () => {
    for (const word of ['ratio:4:2:8', 'ratio:6:3:8', 'ratio:11:8:8', 'ratio:5:3:3', 'ratio:5:0:8'])
      expect(readMarks(word)).toBeNull()
  })
})
