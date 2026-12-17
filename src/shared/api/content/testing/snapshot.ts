import type { ContentItem } from '../cache'

const text = (en: string, ru: string) => ({ en, ru })

const lesson = (id: string, title: string, titleRu: string) => ({
  id,
  title: text(title, titleRu),
  summary: text(`About ${title.toLowerCase()}`, `О теме: ${titleRu.toLowerCase()}`),
  sections: [
    {
      heading: text('Listen', 'Слушайте'),
      blocks: [{ kind: 'text', text: text('Play and listen.', 'Играйте и слушайте.') }],
    },
  ],
})

const pattern = (
  id: string,
  group: string,
  [rh, lh]: readonly [string, string],
  [name, nameRu]: readonly [string, string],
  more: object = {},
): ContentItem => ({
  kind: 'pattern',
  id,
  version: `fixture-pattern-${id}`,
  body: {
    id,
    group,
    name: text(name, nameRu),
    idea: text(`${name} in both hands`, `${nameRu} в обеих руках`),
    rh,
    lh,
    ...more,
  },
})

const SNAPSHOT_FIXTURE: readonly ContentItem[] = [
  {
    kind: 'course',
    id: 'first-scales',
    version: 'fixture-course-scales',
    body: {
      id: 'first-scales',
      title: text('First scales', 'Первые гаммы'),
      line: text('Up and down', 'Вверх и вниз'),
      summary: text('A scale a week.', 'Гамма в неделю.'),
      lessons: [],
      songs: [],
      shelf: 'technique',
      stage: 'beginner',
      weeks: 4,
    },
  },
  {
    kind: 'course',
    id: 'how-to-practise',
    version: 'fixture-course',
    body: {
      id: 'how-to-practise',
      title: text('How to practise', 'Как заниматься'),
      line: text('A plan for every day', 'План на каждый день'),
      summary: text('Short sessions, every day.', 'Короткие занятия каждый день.'),
      lessons: ['daily-plan'],
      songs: ['house'],
      shelf: 'technique',
      stage: 'beginner',
      weeks: 2,
    },
  },
  {
    kind: 'journey',
    id: 'foundations',
    version: 'fixture-journey',
    body: {
      id: 'foundations',
      stage: 'beginner',
      title: text('Foundations', 'Основы'),
      goal: text('Read and play.', 'Читать и играть.'),
      chapters: [
        {
          id: 'first',
          title: text('First sounds', 'Первые звуки'),
          steps: [
            { kind: 'lesson', lessonId: 'first-sounds' },
            { kind: 'chords', family: 'tri' },
          ],
        },
      ],
    },
  },
  {
    kind: 'lesson',
    id: 'first-sounds',
    version: 'fixture-lesson',
    body: lesson('first-sounds', 'First sounds', 'Первые звуки'),
  },
  {
    kind: 'lesson',
    id: 'how-to-practise/daily-plan',
    version: 'fixture-course-lesson',
    body: lesson('daily-plan', 'A daily plan', 'План на день'),
  },
  {
    kind: 'piece',
    id: 'house',
    version: 'fixture-piece',
    body: {
      id: 'house',
      kind: 'song',
      title: 'A Three-Story Old House',
      source: { book: 'called-to-play' },
      key: 'Dm',
      meter: '4/4',
      tempo: 80,
      pattern: 'M1',
      sections: [{ kind: 'verse', lines: ['Dm Gm', 'A Dm'] }],
    },
  },
  {
    kind: 'collection',
    id: 'called-to-play',
    version: 'fixture-method',
    body: {
      id: 'called-to-play',
      kind: 'method',
      title: 'Called to Play for Him',
      author: 'A. Savchenko',
      name: text('Called to Play', 'Призван играть'),
    },
  },
  {
    kind: 'collection',
    id: 'songs',
    version: 'fixture-songs',
    body: {
      id: 'songs',
      kind: 'songs',
      collections: [
        {
          id: 'first-songs',
          name: text('First songs', 'Первые песни'),
          look: { picture: 'music', paint: 'yellow' },
          entries: [
            {
              kind: 'listing',
              id: 'psalm',
              title: 'Псалом',
              titleEn: 'A psalm',
              credits: [{ role: 'music', names: 'A. Composer' }],
              source: { book: 'called-to-play', number: 4, page: 14 },
              key: 'Cm',
              meter: '3/4',
              note: text('Fingers marked.', 'Аппликатура указана.'),
            },
          ],
        },
        {
          id: 'called-to-play',
          name: text('Called to Play', 'Призван играть'),
          look: { picture: 'piano', paint: 'sky' },
          entries: ['house'],
        },
        {
          id: 'studies',
          name: text('Studies', 'Этюды'),
          book: 'called-to-play',
          studies: true,
          entries: ['house'],
        },
      ],
    },
  },
  {
    kind: 'catalog',
    id: 'courses',
    version: 'fixture-catalog',
    body: { courses: ['how-to-practise', 'first-scales'] },
  },
  {
    kind: 'collection',
    id: 'first-ways',
    version: 'fixture-shelf',
    body: {
      id: 'first-ways',
      kind: 'shelf',
      name: text('The first ways', 'Первые способы'),
      book: 'called-to-play',
    },
  },
  {
    kind: 'collection',
    id: 'grooves',
    version: 'fixture-grooves',
    body: { id: 'grooves', kind: 'shelf', name: text('Grooves', 'Ритмы') },
  },
  {
    kind: 'collection',
    id: 'sheets',
    version: 'fixture-sheets',
    body: {
      id: 'sheets',
      kind: 'sheets',
      shelf: 'worship',
      songs: [{ id: 'one', name: 'One', by: 'Band', text: 'C 4/4; verse: C | F', tempo: 100 }],
    },
  },
  pattern('M1', 'first-ways', ['b1', 'o'], ['Bass and chords', 'Бас и аккорды'], {
    method: { code: '1', label: text('Way 1', 'Способ 1') },
  }),
  pattern('r1', 'grooves', ['r1', 'h'], ['Long chords', 'Долгие аккорды']),
  pattern('r2', 'grooves', ['r2', 'alt'], ['Bass and chord', 'Бас и аккорд']),
  pattern('block', 'grooves', ['x1', 'r'], ['Block chords', 'Аккорды блоком']),
  {
    kind: 'exercise',
    id: 'scale',
    version: 'fixture-exercise-scale',
    body: {
      id: 'scale',
      drill: 'scale',
      group: 'scales',
      stage: 'beginner',
      name: text('Scale', 'Гамма'),
      trains: text('Any scale', 'Любая гамма'),
      how: text('Up and down', 'Вверх и вниз'),
      options: {},
      fields: { root: 'scale' },
      own: {},
      tempo: 80,
      swing: 'straight',
    },
  },
  {
    kind: 'exercise',
    id: 'drop-two',
    version: 'fixture-exercise-drop-two',
    body: {
      id: 'drop-two',
      drill: 'drop-two',
      group: 'barryHarris',
      stage: 'professional',
      name: text('Drop-2 sevenths', 'Септаккорды Drop 2'),
      trains: text('The key’s sevenths', 'Септаккорды тональности'),
      how: text('Drop the second note', 'Перенесите второй звук'),
      options: { bothHands: true },
      fields: { root: 'key', inversion: [0, 1, 2, 3] },
      own: { inversion: 0 },
      tempo: 60,
      swing: 'straight',
    },
  },
  {
    kind: 'progression',
    id: 'four-chords',
    version: 'fixture-progression-four',
    body: {
      id: 'four-chords',
      style: 'pop',
      major: 'I V vi IV',
      minor: 'i VI III VII',
      name: text('Four chords', 'Четыре аккорда'),
      character: text('Bright', 'Светлая'),
      pattern: 'r2',
    },
  },
  {
    kind: 'progression',
    id: 'cadence',
    version: 'fixture-progression-cadence',
    body: {
      id: 'cadence',
      style: 'classical',
      major: 'I IV V I',
      name: text('Cadence', 'Каденция'),
      character: text('Settled', 'Устойчивая'),
    },
  },
  {
    kind: 'template',
    id: 'first-week',
    version: 'fixture-template',
    body: {
      id: 'first-week',
      title: text('A first week', 'Первая неделя'),
      line: text('A lesson a day', 'Урок в день'),
      look: { picture: 'piano', paint: 'yellow' },
      lessons: ['day-1'],
    },
  },
  {
    kind: 'lesson',
    id: 'first-week/day-1',
    version: 'fixture-template-lesson',
    body: lesson('day-1', 'Day one', 'День первый'),
  },
]

export default SNAPSHOT_FIXTURE
