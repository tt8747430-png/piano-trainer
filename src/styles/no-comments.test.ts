import { describe, expect, it } from 'vitest'

const STYLES_AND_PAGE = import.meta.glob<string>(['/{src,packages}/**/*.css', '/index.html'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

const COMMENT = /\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/

describe('the styles and the page', () => {
  it('finds the files to check', () => {
    expect(Object.keys(STYLES_AND_PAGE).length).toBeGreaterThan(3)
  })

  it('carry no comments', () => {
    expect(
      Object.entries(STYLES_AND_PAGE)
        .filter(([, text]) => COMMENT.test(text))
        .map(([path]) => path),
    ).toEqual([])
  })
})
