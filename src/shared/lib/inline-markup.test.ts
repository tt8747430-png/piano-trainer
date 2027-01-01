import { describe, expect, it } from 'vitest'
import { inlineParts, inlineText, isSafeHref, type InlinePart } from './inline-markup'

describe('inline markup in a text', () => {
  it('reads bold, italic, both at once and links', () => {
    expect(
      inlineParts('Play **the *root* low**, *softly*, as in [Triads](/lessons/triads).'),
    ).toEqual([
      { text: 'Play ' },
      { text: 'the ', bold: true },
      { text: 'root', bold: true, italic: true },
      { text: ' low', bold: true },
      { text: ', ' },
      { text: 'softly', italic: true },
      { text: ', as in ' },
      { text: 'Triads', href: '/lessons/triads' },
      { text: '.' },
    ])
  })

  it.each<readonly [string, readonly InlinePart[]]>([
    ['plain words', [{ text: 'C – E – G, 1·3·5' }]],
    ['signs that are only signs', [{ text: '2 * 3 = 6 [see] a\\b **' }]],
    [
      'a bold link beside words',
      [{ text: 'See ' }, { text: 'this', bold: true, href: '/glossary' }],
    ],
    [
      'bold and italic side by side',
      [
        { text: 'a', bold: true },
        { text: 'b', italic: true },
      ],
    ],
    [
      'italic inside bold',
      [
        { text: 'a ', bold: true },
        { text: 'b', bold: true, italic: true },
      ],
    ],
  ])('writes and reads back %s', (_, parts) => {
    expect(inlineParts(inlineText(parts))).toEqual(parts)
  })

  it('keeps the spaces outside the signs, where Markdown wants them', () => {
    expect(inlineText([{ text: 'a' }, { text: ' b ', bold: true }, { text: 'c' }])).toBe(
      'a **b** c',
    )
  })

  it('leaves a sign without its pair as it is', () => {
    expect(inlineParts('4 * 4 and [a]')).toEqual([{ text: '4 * 4 and [a]' }])
  })

  it('opens only the app’s own pages and https links', () => {
    expect(['/glossary#chord', 'https://example.com/a'].every(isSafeHref)).toBe(true)
    expect(
      ['//evil.example', 'javascript:alert(1)', 'http://a.example', 'mailto:a@b'].some(isSafeHref),
    ).toBe(false)
    expect(inlineParts('[x](javascript:alert)')).toEqual([{ text: 'x' }])
  })
})

it('keeps a link whose address has brackets or spaces', () => {
  const parts = [{ text: 'C', href: 'https://en.wikipedia.org/wiki/C_(musical note)' }]
  expect(inlineParts(inlineText(parts))).toEqual([
    { text: 'C', href: 'https://en.wikipedia.org/wiki/C_%28musical%20note%29' },
  ])
})
