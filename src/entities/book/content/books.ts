import type { BookCollection } from '../model/collection-schema'

export const BOOKS: readonly BookCollection[] = [
  {
    id: 'bozhe-spasibo',
    kind: 'book',
    title: '«Боже, спасибо»',
    author: 'Надежда Боброва',
  },
  {
    id: 'called-to-play',
    kind: 'method',
    title: 'Called to Play for Him',
    author: 'A. Savchenko',
    name: {
      en: 'Called to Play',
      ru: 'Призван играть',
    },
  },
  {
    id: 'called-to-play-2',
    kind: 'method',
    title: 'Призван играть для Него. Уровень 2',
    author: 'Александр Савченко',
    name: {
      en: 'Called to Play 2',
      ru: 'Призван играть 2',
    },
  },
  {
    id: 'seven-types',
    kind: 'method',
    title: 'Семь основных видов аккомпанемента',
    author: 'Н. В. Боброва',
    name: {
      en: 'Bobrova',
      ru: 'Боброва',
    },
  },
  {
    id: 'gorshkov',
    kind: 'method',
    title: 'Курс по аккомпанементу',
    author: 'Василий Горшков',
    name: {
      en: 'Gorshkov',
      ru: 'Горшков',
    },
  },
]
