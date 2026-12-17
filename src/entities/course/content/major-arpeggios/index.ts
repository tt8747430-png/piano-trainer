import { songsOf } from '../shelf'
import type { Course } from '../../model/types'
import { arpeggioLesson, MAJOR_TONICS } from '../scale-lessons'
import understanding from './understanding'

const course: Course = {
  id: 'major-arpeggios',
  shelf: 'technique',
  stage: 'intermediate',
  title: { en: 'Major Arpeggios', ru: 'Мажорные арпеджио' },
  line: { en: 'All twelve, by the circle of fifths', ru: 'Все двенадцать по квинтовому кругу' },
  summary: {
    en: 'The major arpeggio in all twelve keys, in circle-of-fifths order. Each lesson takes one triad over two octaves, with both hands’ fingering and its inversions.',
    ru: 'Мажорные арпеджио во всех двенадцати тональностях, по квинтовому кругу. В каждом уроке одно трезвучие на две октавы: аппликатура обеих рук и обращения.',
  },
  weeks: 13,
  lessons: [understanding, ...MAJOR_TONICS.map((tonic) => arpeggioLesson({ tonic, minor: false }))],
  songs: songsOf('major-arpeggios'),
}

export default course
