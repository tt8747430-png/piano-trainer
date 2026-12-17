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

const SNAPSHOT_FIXTURE: readonly ContentItem[] = [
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
]

export default SNAPSHOT_FIXTURE
