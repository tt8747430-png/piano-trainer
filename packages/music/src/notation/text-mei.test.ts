import { describe, expect, it } from 'vitest'
import { styledStaffText } from './text-mei'

describe('staff text in its resolved style', () => {
  it('writes default text upright (Verovio draws a dir in italic), and a whole run as one rend', () => {
    expect(styledStaffText({ text: 'a\nb' }, [], 't1')).toEqual({
      xml: '<rend fontstyle="normal">a<lb/>b</rend>',
      kinds: [],
      border: false,
    })
    expect(
      styledStaffText({ text: 'x', textRuns: [{ style: 'character.bold-underline' }] }, [], 't1'),
    ).toEqual({
      xml: '<rend fontweight="bold" fontstyle="normal">x</rend>',
      kinds: ['underline'],
      border: false,
    })
  })

  it('takes the paragraph style’s size, alignment, font and border from the song and layout', () => {
    const song = {
      paragraph: [
        {
          id: 'paragraph.boxed',
          parent: 'paragraph.defaulttext',
          border: true,
          font: 'sans' as const,
        },
      ],
    }
    const layout = { paragraph: [{ id: 'paragraph.defaulttext', size: 10 }] }
    expect(
      styledStaffText({ text: 'x', textStyle: 'paragraph.boxed' }, [song, layout], 't1'),
    ).toEqual({
      xml: '<rend fontstyle="normal">x</rend>',
      kinds: ['font-sans'],
      border: true,
    })
    expect(styledStaffText({ text: 'Fine', textStyle: 'paragraph.flowtitle' }, [], 't1').xml).toBe(
      '<rend fontstyle="normal" fontsize="133.3%" halign="center">Fine</rend>',
    )
  })

  it('stands letters upright that are taken out of an italic style', () => {
    const styles = [{ paragraph: [{ id: 'paragraph.mine', italic: true }] }]
    const textRuns = [{ style: 'character.noitalic', from: 5, to: 6 }]
    expect(
      styledStaffText({ text: 'poco a poco', textStyle: 'paragraph.mine', textRuns }, styles, 't1')
        .xml,
    ).toBe(
      '<rend fontstyle="italic">poco </rend><rend fontstyle="normal">a</rend><rend fontstyle="italic"> poco</rend>',
    )
  })

  it('names each run that carries a decoration, so the drawing can underline it', () => {
    expect(
      styledStaffText(
        {
          text: 'poco a poco',
          textRuns: [
            { style: 'character.italic', from: 5, to: 6 },
            { style: 'character.underline', from: 7, to: 11 },
          ],
        },
        [],
        't1',
      ).xml,
    ).toBe(
      '<rend fontstyle="normal">poco <rend fontstyle="italic">a</rend> <rend xml:id="t1-run3-underline">poco</rend></rend>',
    )
  })
})
