import { describe, expect, it } from 'vitest'
import { readMarks } from './note-marks'
import { sharedMusicInBars } from './sections-step'
import { textStylesOfFlags } from './text-styles-step'

const SONG = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C F'] } as const

describe('the step that turns text flags into character styles', () => {
  it('names one character style for each text’s flags, in staves, hands, ossia and versions', () => {
    const notes = 'C5/2[txt:dolce,tbold,titalic,terase] D5/2[txt:a,tunder,tstrike] | E5/4[stacc]'
    const body = {
      ...SONG,
      staves: [{ notes }],
      hands: { rh: 'C5/4[txt:x,tbold]' },
      ossia: { lh: 'C3/4[txt:y,tstrike]' },
      versions: [
        { id: 'easy', name: { en: 'Easy', ru: 'Лёгкая' }, music: { ...SONG, staves: [{ notes }] } },
      ],
    }
    const styled =
      'C5/2[txt:dolce,tchar:character.bold-italic,terase] D5/2[txt:a,tchar:character.underline-strikethrough] | E5/4[stacc]'
    expect(textStylesOfFlags(body)).toEqual({
      ...body,
      staves: [{ notes: styled }],
      hands: { rh: 'C5/4[txt:x,tchar:character.bold]' },
      ossia: { lh: 'C3/4[txt:y,tchar:character.strikethrough]' },
      versions: [{ ...body.versions[0], music: { ...SONG, staves: [{ notes: styled }] } }],
    })
    expect(readMarks('txt:dolce,tchar:character.bold-italic,terase')).toEqual({
      text: 'dolce',
      textRuns: [{ style: 'character.bold-italic' }],
      textErase: true,
    })
  })

  it('moves a layout’s text sizes and fonts onto the paragraph styles they drew', () => {
    const body = {
      ...SONG,
      layouts: {
        score: {
          text: {
            title: { font: 'sans', size: 34 },
            credits: { font: 'serif', size: 13 },
            tempo: { font: 'sans', size: 15.5 },
          },
          pageSize: 'a4',
        },
        parts: { piano: { text: { font: 'serif', words: 14 } } },
        custom: [
          {
            id: 'c1',
            name: 'Mine',
            players: [],
            format: { text: { chords: { font: 'serif', size: 15 } } },
          },
        ],
      },
    }
    expect(textStylesOfFlags(body).layouts).toEqual({
      score: {
        pageSize: 'a4',
        styles: {
          paragraph: [
            { id: 'paragraph.title', font: 'sans', size: 34 },
            { id: 'paragraph.tempo', font: 'sans', size: 15.5 },
            { id: 'paragraph.defaulttext', font: 'sans', size: 14.31 },
          ],
        },
      },
      parts: { piano: { styles: { paragraph: [{ id: 'paragraph.lyrics', size: 14 }] } } },
      custom: [{ id: 'c1', name: 'Mine', players: [], format: {} }],
    })
  })

  it('runs in the read-side step for shared music', () => {
    const shared = sharedMusicInBars({ ...SONG, staves: [{ notes: 'C5/4[txt:a,tbold]' }] })
    expect(shared).toMatchObject({
      flows: [{ music: { staves: [{ notes: 'C5/4[txt:a,tchar:character.bold]' }] } }],
    })
  })

  it('leaves music without flags as it was', () => {
    const body = { ...SONG, staves: [{ notes: 'C5/4[txt:tbold-ish]' }] }
    expect(textStylesOfFlags(body)).toEqual(body)
  })
})
