import { describe, expect, it } from 'vitest'
import { splitSnapshot } from './split-snapshot'

const text = (en: string) => ({ en, ru: en })
const lesson = (id: string) => ({
  kind: 'lesson',
  id,
  version: 'v1',
  body: {
    id,
    title: text('Triads'),
    summary: text('Three notes'),
    sections: [
      {
        heading: text('Root'),
        blocks: [{ kind: 'text', text: text('Long') }],
        takeaway: text('T'),
      },
      { heading: text('Third'), blocks: [{ kind: 'text', text: text('Longer') }] },
    ],
  },
})
const piece = { kind: 'piece', id: 'minuet-g', version: 'v1', body: { title: text('Minuet') } }
const template = { kind: 'template', id: 'starter', version: 'v1', body: { lessons: ['one'] } }

describe('the published content, split for the first load', () => {
  it('leaves a lesson its title, summary and headings, and sends its texts later', () => {
    const { first, lessonTexts } = splitSnapshot([piece, lesson('triads')])
    expect(first).toEqual([
      piece,
      {
        ...lesson('triads'),
        body: {
          ...lesson('triads').body,
          sections: [
            { heading: text('Root'), blocks: [] },
            { heading: text('Third'), blocks: [] },
          ],
        },
      },
    ])
    expect(lessonTexts).toEqual([lesson('triads')])
  })

  it("keeps a template's lessons whole, since a new course copies them at once", () => {
    const { first, lessonTexts } = splitSnapshot([template, lesson('starter/one')])
    expect(first).toEqual([template, lesson('starter/one')])
    expect(lessonTexts).toEqual([])
  })
})
