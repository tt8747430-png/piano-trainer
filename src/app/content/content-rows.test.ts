import { describe, expect, it } from 'vitest'
import { contentJsonSchemas } from './content-json-schemas'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { contentProblems, danglingLinks, parseContentRow, type ContentRow } from './content-rows'

const text = (en: string, ru = en) => ({ en, ru })

const FIGURES = SNAPSHOT_FIXTURE.filter(({ kind }) => kind === 'figure')
const GROUPS = SNAPSHOT_FIXTURE.filter(({ kind }) => kind === 'group')

const linking = (target: object): ContentRow => ({
  kind: 'lesson',
  id: 'links',
  body: {
    id: 'links',
    title: text('Links'),
    summary: text('Links'),
    sections: [
      {
        heading: text('Links'),
        blocks: [{ kind: 'link', title: text('Go'), target }],
      },
    ],
  },
})

describe('the test snapshot', () => {
  it('has every row read and every link landing', () => {
    expect(contentProblems(SNAPSHOT_FIXTURE)).toStrictEqual([])
  })

  it('names a course that would never be listed', () => {
    const body = { id: 'scales', title: text('Scales'), summary: text('Every key') }
    expect(contentProblems([{ kind: 'course', id: 'scales', body }])).toStrictEqual([
      'course scales: needs its lessons, short description, shelf, stage and weeks to be listed',
    ])
  })
  it('names a song in no collection, and music in an about that cannot be read', () => {
    const house = SNAPSHOT_FIXTURE.find(({ kind, id }) => kind === 'piece' && id === 'house')
    if (!house) throw new Error('no song')
    const about = [{ heading: text('Play'), blocks: [{ kind: 'chords', symbols: ['H#'] }] }]
    expect(
      contentProblems([house, { kind: 'catalog', id: 'courses', body: { courses: [], about } }]),
    ).toEqual(
      expect.arrayContaining([
        'piece house: is in no song collection',
        'catalog courses: "H#" cannot be read as music',
      ]),
    )
  })
})

describe('parseContentRow', () => {
  it.each([
    ['piece', { id: 'other', kind: 'listing' }],
    ['lesson', { id: 'x' }],
    ['course', { id: 'x' }],
    ['journey', { id: 'x' }],
    ['catalog', { courses: 'all' }],
    ['progression', { id: 'x' }],
    ['pattern', { id: 'x', group: 'genres' }],
    ['exercise', { id: 'x', drill: 'scale' }],
    ['collection', { id: 'x', kind: 'book', title: 'X' }],
    ['template', { id: 'x', lessons: [] }],
    ['style', { id: 'x', order: 1, family: 'pop', tempo: 100, variations: [] }],
    ['figure', { id: 'x', order: 1, hand: 'rh', group: 'chords', name: text('X') }],
  ] as const)('refuses a broken %s row', (kind, body) => {
    expect(parseContentRow({ kind, id: 'x', body }).ok).toBe(false)
  })

  it('reads a lesson in a course by its own id', () => {
    const row = linking({ opens: 'chords', chord: 'C' })
    expect(parseContentRow({ ...row, id: 'course/links' }).ok).toBe(true)
  })
})

describe('danglingLinks', () => {
  it('names a style, family, group or course shelf no group row holds', () => {
    const rows: ContentRow[] = [
      ...GROUPS,
      {
        kind: 'group',
        id: 'exercise-group/etudes',
        body: {
          id: 'exercise-group/etudes',
          of: 'exercise-group',
          order: 9,
          name: text('Etudes'),
          shelf: 'classics',
          paint: 'sand',
        },
      },
      {
        kind: 'course',
        id: 'attic-course',
        body: { id: 'attic-course', title: text('Attic'), summary: text('Old'), shelf: 'attic' },
      },
      {
        kind: 'progression',
        id: 'axis',
        body: {
          id: 'axis',
          order: 1,
          style: 'polka',
          name: text('Axis'),
          character: text('Bright'),
          major: 'I V vi IV',
        },
      },
    ]
    expect(danglingLinks(rows)).toStrictEqual([
      {
        kind: 'group',
        id: 'exercise-group/etudes',
        field: 'shelf',
        to: 'group exercise-shelf/classics',
      },
      { kind: 'course', id: 'attic-course', field: 'shelf', to: 'group course-shelf/attic' },
      { kind: 'progression', id: 'axis', field: 'style', to: 'group progression-style/polka' },
    ])
  })

  it('names each link that lands nowhere', () => {
    const rows: ContentRow[] = [
      linking({ opens: 'lesson', lesson: 'gone' }),
      {
        kind: 'journey',
        id: 'first',
        body: {
          id: 'first',
          stage: 'beginner',
          title: text('First'),
          goal: text('Play'),
          chapters: [
            {
              id: 'one',
              title: text('One'),
              steps: [
                { kind: 'lesson', lessonId: 'links' },
                { kind: 'lesson', lessonId: 'lost' },
              ],
            },
          ],
        },
      },
      { kind: 'catalog', id: 'courses', body: { courses: ['nowhere'] } },
    ]
    expect(danglingLinks(rows)).toStrictEqual([
      {
        kind: 'lesson',
        id: 'links',
        field: 'sections.0.blocks.0.target.lesson',
        to: 'lesson gone',
      },
      { kind: 'journey', id: 'first', field: 'chapters.0.steps.1.lessonId', to: 'lesson lost' },
      { kind: 'catalog', id: 'courses', field: 'courses.0', to: 'course nowhere' },
    ])
  })

  it('names each pattern, exercise, book and lesson the new kinds link to', () => {
    const pattern = (id: string, group: string): ContentRow => ({
      kind: 'pattern',
      id,
      body: { id, order: 1, group, name: text('P'), idea: text('P'), rh: 'b1', lh: 'o' },
    })
    const rows: ContentRow[] = [
      ...GROUPS,
      ...FIGURES,
      {
        kind: 'collection',
        id: 'shelf',
        body: { id: 'shelf', order: 1, kind: 'shelf', name: text('S') },
      },
      {
        kind: 'collection',
        id: 'ways',
        body: { id: 'ways', order: 2, kind: 'shelf', name: text('W'), book: 'lost-book' },
      },
      pattern('M1', 'shelf'),
      pattern('M2', 'nowhere'),
      {
        kind: 'progression',
        id: 'axis',
        body: {
          id: 'axis',
          order: 1,
          style: 'pop',
          major: 'I V vi IV',
          name: text('Axis'),
          character: text('Bright'),
          pattern: 'M9',
        },
      },
      {
        kind: 'piece',
        id: 'tune',
        body: {
          id: 'tune',
          kind: 'song',
          title: 'Tune',
          key: 'C',
          meter: '4/4',
          tempo: 90,
          pattern: 'M1',
          source: { book: 'hymnal' },
          lines: ['{verse pattern=M7} C | F'],
        },
      },
      linking({ opens: 'exercise', exercise: 'trills' }),
      {
        kind: 'template',
        id: 'week',
        body: {
          id: 'week',
          title: text('Week'),
          line: text('Daily'),
          look: { picture: 'piano', paint: 'yellow' },
          lessons: ['day-1'],
        },
      },
    ]
    expect(danglingLinks(rows)).toStrictEqual([
      { kind: 'collection', id: 'ways', field: 'book', to: 'collection lost-book' },
      { kind: 'pattern', id: 'M2', field: 'group', to: 'collection nowhere' },
      { kind: 'progression', id: 'axis', field: 'pattern', to: 'pattern M9' },
      { kind: 'piece', id: 'tune', field: 'source.book', to: 'collection hymnal' },
      { kind: 'piece', id: 'tune', field: 'lines.0', to: 'pattern M7' },
      {
        kind: 'lesson',
        id: 'links',
        field: 'sections.0.blocks.0.target.exercise',
        to: 'exercise trills',
      },
      { kind: 'template', id: 'week', field: 'lessons.0', to: 'lesson week/day-1' },
    ])
  })

  it('names each figure a pattern, a style and a tune figure link to', () => {
    const rows: ContentRow[] = [
      ...GROUPS,
      ...FIGURES,
      {
        kind: 'collection',
        id: 'shelf',
        body: { id: 'shelf', order: 1, kind: 'shelf', name: text('S') },
      },
      {
        kind: 'pattern',
        id: 'M1',
        body: {
          id: 'M1',
          order: 1,
          group: 'shelf',
          name: text('P'),
          idea: text('P'),
          rh: 'b9',
          lh: 'o',
        },
      },
      {
        kind: 'style',
        id: 'pop-1',
        body: {
          id: 'pop-1',
          order: 1,
          family: 'pop',
          name: text('Pop 1'),
          tempo: 100,
          variations: [{ rh: 'b1', lh: 'zz' }],
        },
      },
      {
        kind: 'figure',
        id: 'rh-melH',
        body: {
          id: 'rh-melH',
          order: 99,
          hand: 'rh',
          group: 'tune',
          name: text('Melody'),
          figure: { kind: 'tune', use: 'ends', between: 'r4b', withoutTune: 'r9' },
        },
      },
    ]
    expect(danglingLinks(rows)).toStrictEqual([
      { kind: 'pattern', id: 'M1', field: 'rh', to: 'figure rh-b9' },
      { kind: 'style', id: 'pop-1', field: 'variations.0.lh', to: 'figure lh-zz' },
      { kind: 'figure', id: 'rh-melH', field: 'figure.withoutTune', to: 'figure rh-r9' },
    ])
  })

  it('names each song, book and song collection the songs row, a course and a made song link to', () => {
    const tune = {
      id: 'tune',
      kind: 'song',
      title: 'Tune',
      key: 'C',
      meter: '4/4',
      tempo: 90,
      pattern: 'M1',
      lines: ['{verse} C | F'],
    }
    const rows: ContentRow[] = [
      ...GROUPS,
      ...FIGURES,
      {
        kind: 'pattern',
        id: 'M1',
        body: {
          id: 'M1',
          order: 1,
          group: 'hymnal',
          name: text('P'),
          idea: text('P'),
          rh: 'b1',
          lh: 'o',
        },
      },
      {
        kind: 'collection',
        id: 'hymnal',
        body: { id: 'hymnal', order: 1, kind: 'book', title: 'Hymnal', author: 'A' },
      },
      { kind: 'piece', id: 'tune', body: tune },
      {
        kind: 'collection',
        id: 'songs',
        body: {
          id: 'songs',
          order: 2,
          kind: 'songs',
          collections: [
            {
              id: 'hymns',
              name: text('Hymns'),
              book: 'hymnal',
              entries: [
                'tune',
                'gone',
                {
                  kind: 'listing',
                  id: 'psalm',
                  title: 'Psalm',
                  source: { book: 'psalter' },
                  key: 'C',
                  meter: '4/4',
                },
              ],
            },
            { id: 'studies', name: text('Studies'), book: 'lost', studies: true, entries: [] },
          ],
        },
      },
      { kind: 'piece', id: 'made', body: { ...tune, id: 'made', collection: 'hymns' } },
      { kind: 'piece', id: 'stray', body: { ...tune, id: 'stray', collection: 'studies' } },
      {
        kind: 'course',
        id: 'basics',
        body: {
          id: 'basics',
          title: text('Basics'),
          summary: text('Start'),
          songs: ['tune', 'lost-song'],
        },
      },
    ]
    expect(danglingLinks(rows)).toStrictEqual([
      { kind: 'collection', id: 'songs', field: 'collections.0.entries.1', to: 'piece gone' },
      {
        kind: 'collection',
        id: 'songs',
        field: 'collections.0.entries.2.source.book',
        to: 'collection psalter',
      },
      { kind: 'collection', id: 'songs', field: 'collections.1.book', to: 'collection lost' },
      { kind: 'piece', id: 'stray', field: 'collection', to: 'song collection studies' },
      { kind: 'course', id: 'basics', field: 'songs.1', to: 'piece lost-song' },
    ])
  })

  it.each([
    [{ trainer: 'chords', drill: 'ear' }, []],
    [{ trainer: 'chord' }, [['trainer', 'trainer chord']]],
    [{ trainer: 'terms', drill: 'ear' }, [['drill', 'trainer terms/ear']]],
  ])('knows the drills the app has: %o', (drill, missing) => {
    expect(danglingLinks([linking({ opens: 'quiz', ...drill })])).toMatchObject(
      missing.map(([field, to]) => ({ field: `sections.0.blocks.0.target.${field}`, to })),
    )
  })

  it('finds a course lesson under its course', () => {
    const rows: ContentRow[] = [
      { ...linking({ opens: 'chords', chord: 'C' }), id: 'basics/links' },
      {
        kind: 'course',
        id: 'basics',
        body: { id: 'basics', title: text('Basics'), summary: text('Start'), lessons: ['links'] },
      },
    ]
    expect(danglingLinks(rows)).toStrictEqual([])
  })
})

describe('contentJsonSchemas', () => {
  it('writes a closed JSON Schema for every kind', () => {
    const schemas = contentJsonSchemas()
    expect(schemas.map(({ kind }) => kind)).toStrictEqual([
      'piece',
      'lesson',
      'course',
      'journey',
      'catalog',
      'progression',
      'pattern',
      'exercise',
      'collection',
      'template',
      'style',
      'figure',
      'document',
      'group',
    ])
    const lesson = schemas.find(({ kind }) => kind === 'lesson')?.schema
    expect(lesson).toMatchObject({
      type: 'object',
      required: ['id', 'title', 'summary', 'sections'],
      additionalProperties: false,
    })
  })
})
