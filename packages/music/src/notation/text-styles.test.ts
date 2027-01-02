import { describe, expect, it } from 'vitest'
import characterRows from './data/character-styles.json'
import {
  flagsOfLetters,
  runsAfterTyping,
  withLetterFlag,
  characterStyleWith,
  pageTextOf,
  paragraphLook,
  PARAGRAPH_STYLE_IDS,
  runLook,
  savedTextStyles,
  textSegments,
  TEXT_POINTS,
  withParagraphChange,
} from './text-styles'

describe('the text style library', () => {
  it('holds Dorico’s 21 paragraph styles and the app’s own kinds, each inheriting from Default Text', () => {
    expect(PARAGRAPH_STYLE_IDS).toHaveLength(25)
    expect(PARAGRAPH_STYLE_IDS).toContain('paragraph.flowtitle')
    expect(paragraphLook('paragraph.defaulttext', [])).toEqual({
      font: 'serif',
      size: 12,
      sizing: 'staff',
      align: 'left',
      bold: false,
      italic: false,
      underline: false,
      strikethrough: false,
      border: false,
    })
  })

  it('names a character style for every mix of bold, italic, underline and strikethrough', () => {
    expect(characterRows).toHaveLength(15)
    expect(characterStyleWith(new Set(['italic', 'bold']))).toBe('character.bold-italic')
    expect(characterStyleWith(new Set())).toBeUndefined()
    expect(runLook(paragraphLook(undefined, []), 'character.bold-underline', [])).toMatchObject({
      bold: true,
      italic: false,
      underline: true,
    })
  })

  it('resolves a style through its parents, then the song’s changes, then the layout’s', () => {
    const song = {
      paragraph: [
        { id: 'paragraph.defaulttext', font: 'sans' as const },
        { id: 'paragraph.boxed', name: 'Boxed', parent: 'paragraph.defaulttext', border: true },
      ],
    }
    const layout = { paragraph: [{ id: 'paragraph.boxed', size: 14 }] }
    expect(paragraphLook('paragraph.boxed', [song, layout])).toMatchObject({
      font: 'sans',
      size: 14,
      border: true,
    })
    expect(paragraphLook('paragraph.flowtitle', [])).toMatchObject({ size: 16, align: 'centre' })
    expect(paragraphLook('paragraph.gone', [])).toEqual(paragraphLook(undefined, []))
  })

  it('keeps the look of a default text whose parent is gone', () => {
    const song = {
      paragraph: [{ id: 'paragraph.defaulttext', parent: 'paragraph.gone', size: 14 }],
    }
    expect(paragraphLook('paragraph.defaulttext', [song])).toMatchObject({
      size: 14,
      font: 'serif',
    })
  })

  it('lays a character style over the paragraph look', () => {
    const look = paragraphLook('paragraph.tempo', [])
    expect(runLook(look, 'character.italic', [])).toMatchObject({ bold: true, italic: true })
    expect(runLook(look, 'character.none', [])).toBe(look)
  })

  it('cuts a text into the runs its character styles cover', () => {
    expect(
      textSegments('Allegro vivace', [
        { style: 'character.bold' },
        { style: 'character.italic', from: 8, to: 14 },
      ]),
    ).toEqual([
      { text: 'Allegro ', style: 'character.bold' },
      { text: 'vivace', style: 'character.italic' },
    ])
    expect(textSegments('dolce', undefined)).toEqual([{ text: 'dolce' }])
  })

  it('reads only well-formed saved styles and keeps a song’s change beside its others', () => {
    expect(
      savedTextStyles({
        paragraph: [{ id: 'paragraph.title', size: 34, align: 'nowhere' }, { id: 'bad' }],
        character: [{ id: 'character.loud', name: 'Loud', bold: true, size: 2 }],
      }),
    ).toEqual({
      paragraph: [{ id: 'paragraph.title', size: 34 }],
      character: [{ id: 'character.loud', name: 'Loud', bold: true }],
    })
    expect(savedTextStyles({ paragraph: [] })).toBeUndefined()
    const changed = withParagraphChange(
      { paragraph: [{ id: 'paragraph.title', size: 34 }] },
      'paragraph.title',
      {
        font: 'sans',
      },
    )
    expect(changed).toEqual({ paragraph: [{ id: 'paragraph.title', size: 34, font: 'sans' }] })
  })

  it('gives the page’s text parts their standard sizes from the library', () => {
    const text = pageTextOf([])
    expect(text.title.size).toBe(TEXT_POINTS.title.standard)
    expect(TEXT_POINTS.title.standard).toBe(30)
    expect(TEXT_POINTS.chords.standard).toBe(15)
    expect(TEXT_POINTS.text.standard).toBe(12)
  })
})

describe('the style of chosen letters', () => {
  const TEXT = 'with joy'
  const JOY = { from: 5, to: 8 }

  it('sets and clears a style on the chosen letters, and keeps one style for a whole text', () => {
    const bold = withLetterFlag({ text: TEXT }, JOY, 'bold', [])
    expect(bold).toEqual([{ style: 'character.bold', from: 5, to: 8 }])
    const both = withLetterFlag({ text: TEXT, textRuns: bold }, { from: 0, to: 8 }, 'italic', [])
    expect(both).toEqual([
      { style: 'character.italic', from: 0, to: 5 },
      { style: 'character.bold-italic', from: 5, to: 8 },
    ])
    expect([...flagsOfLetters({ text: TEXT, textRuns: both }, { from: 0, to: 8 }, [])]).toEqual([
      'italic',
    ])
    expect(withLetterFlag({ text: TEXT, textRuns: bold }, { from: 0, to: 8 }, 'bold', [])).toEqual([
      { style: 'character.bold' },
    ])
    expect(withLetterFlag({ text: TEXT, textRuns: bold }, JOY, 'bold', [])).toBeUndefined()
  })

  it('takes a flag off letters that their paragraph style sets, and gives it back', () => {
    const styles = [{ paragraph: [{ id: 'paragraph.mine', italic: true }] }]
    const words = { text: TEXT, textStyle: 'paragraph.mine' }
    expect([...flagsOfLetters(words, JOY, styles)]).toEqual(['italic'])
    const textRuns = withLetterFlag(words, JOY, 'italic', styles)
    expect([...flagsOfLetters({ ...words, textRuns }, JOY, styles)]).toEqual([])
    expect([...flagsOfLetters({ ...words, textRuns }, { from: 0, to: 4 }, styles)]).toEqual([
      'italic',
    ])
    const look = paragraphLook('paragraph.mine', styles)
    expect(runLook(look, textRuns?.[0]?.style ?? '', styles)).toMatchObject({ italic: false })
    expect(withLetterFlag({ ...words, textRuns }, JOY, 'italic', styles)).toBeUndefined()
  })

  it.each([
    ['typed before', 'oh with joy', [8, 11]],
    ['typed after', 'with joy!', [5, 9]],
    ['cut from it', 'with jo', [5, 7]],
    ['replaced', 'without', undefined],
    ['typed inside', 'with jooy', [5, 9]],
  ])('moves a style with its letters when words are %s', (_, after, run) => {
    expect(runsAfterTyping(TEXT, after, [{ style: 'character.bold', ...JOY }])).toEqual(
      run && [{ style: 'character.bold', from: run[0], to: run[1] }],
    )
  })
})
