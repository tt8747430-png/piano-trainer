import type { WrittenStyle } from '../../model/style-types'
import { JAZZ_FILL, SOFT_FILL, WALTZ_FILL } from './fills'

const RIDE = 'x...x.x.x...x.x.'
const FOOT = '....x.......x...'

export const JAZZ_STYLES: readonly WrittenStyle[] = [
  {
    id: 'swing-1',
    family: 'jazz',
    name: { en: 'Swing 1', ru: 'Свинг 1' },
    tempo: 132,
    swing: true,
    bass: 'bassUpright',
    variations: [
      {
        rh: 'jaz',
        lh: 'shell',
        bass: 'R...3...5...A...',
        drums: { ride: RIDE, hatPedal: FOOT },
        fill: { drums: JAZZ_FILL },
      },
      {
        rh: 'r1',
        lh: 'shell',
        bass: 'R.......5.......',
        drums: { ride: RIDE, hatPedal: FOOT },
        fill: { drums: JAZZ_FILL },
      },
      {
        rh: 'b1',
        lh: 'shell',
        bass: 'R...5...8...A...',
        drums: { ride: RIDE, hatPedal: FOOT, snare: '......o.......o.', kick: 'o.......o.......' },
        fill: { drums: JAZZ_FILL },
      },
    ],
  },
  {
    id: 'swing-2',
    family: 'jazz',
    name: { en: 'Swing 2', ru: 'Свинг 2' },
    tempo: 168,
    swing: true,
    bass: 'bassUpright',
    variations: [
      {
        rh: 'b1',
        lh: 'chs',
        bass: 'R...5...3...A...',
        drums: { ride: RIDE, hatPedal: FOOT, snare: '..........o.....' },
        fill: { drums: JAZZ_FILL },
      },
      {
        rh: 'jaz',
        lh: 'chs',
        bass: 'R...3...5...A...',
        drums: { ride: 'x.x.x.x.x.x.x.x.', hatPedal: FOOT, snare: '....x.......x...' },
        fill: { drums: JAZZ_FILL },
        crash: true,
      },
    ],
  },
  {
    id: 'jazz-ballad',
    family: 'jazz',
    name: { en: 'Jazz ballad', ru: 'Джазовая баллада' },
    tempo: 60,
    swing: true,
    bass: 'bassUpright',
    variations: [
      {
        rh: 'r1',
        lh: 'shell',
        bass: 'R.......5.......',
        drums: { ride: 'o...o.o.o...o.o.', hatPedal: FOOT },
        fill: { drums: SOFT_FILL },
      },
      {
        rh: 'x1',
        lh: 'shell',
        bass: 'R...3...5...A...',
        drums: { ride: RIDE, hatPedal: FOOT },
        fill: { drums: JAZZ_FILL },
      },
    ],
  },
  {
    id: 'jazz-waltz',
    family: 'jazz',
    name: { en: 'Jazz waltz', ru: 'Джазовый вальс' },
    tempo: 144,
    meter: '3/4',
    swing: true,
    bass: 'bassUpright',
    variations: [
      {
        rh: 'b1',
        lh: 'shell',
        bass: 'R...5...A...',
        drums: { ride: 'x...x.x.x...', hatPedal: '....x...x...', kick: 'o...........' },
        fill: { drums: WALTZ_FILL },
      },
      {
        rh: 'r1',
        lh: 'shell',
        bass: 'R...........',
        drums: { ride: 'x...x...x...', hatPedal: '....x...x...' },
        fill: { drums: WALTZ_FILL },
      },
    ],
  },
  {
    id: 'shuffle',
    family: 'blues',
    name: { en: 'Shuffle', ru: 'Шаффл' },
    tempo: 112,
    swing: true,
    variations: [
      {
        rh: 'blu',
        lh: 'o',
        bass: 'R.3.5.5.R.3.5.A.',
        drums: { ride: 'x.x.x.x.x.x.x.x.', snare: '....X.......X...', kick: 'X.......X.......' },
        fill: {
          drums: { ride: 'x.x.x.x.x.x.....', snare: '....X...x.x.x.x.', kick: 'X.......X.......' },
        },
      },
      {
        rh: 'r3',
        lh: 'o',
        bass: 'R.3.5.8.R.8.5.3.',
        drums: {
          hatClosed: 'x.x.x.x.x.x.x.x.',
          snare: '....X.......X...',
          kick: 'X.......X.x.....',
        },
        fill: { drums: JAZZ_FILL },
        crash: true,
      },
    ],
  },
  {
    id: 'slow-blues',
    family: 'blues',
    name: { en: 'Slow blues', ru: 'Медленный блюз' },
    tempo: 66,
    swing: true,
    variations: [
      {
        rh: 'r3',
        lh: 'o',
        bass: 'R...5...R...A...',
        drums: {
          hatClosed: 'xxx.xxx.xxx.xxx.',
          snare: '....X.......X...',
          kick: 'X.......X.......',
        },
        fill: {
          drums: {
            hatClosed: 'xxx.xxx.........',
            snare: '....X...xxx.xxx.',
            kick: 'X.......X.......',
          },
        },
      },
      {
        rh: 'blu',
        lh: 'o',
        bass: 'R.3.5.8.R.8.5.A.',
        drums: { ride: 'xxx.xxx.xxx.xxx.', snare: '....X.......X...', kick: 'X.......X.......' },
        fill: { drums: JAZZ_FILL },
      },
    ],
  },
  {
    id: 'alberti',
    family: 'classical',
    name: { en: 'Alberti', ru: 'Альбертиевы басы' },
    tempo: 96,
    variations: [{ rh: 'r4b', lh: 'r' }],
  },
  {
    id: 'arpeggio',
    family: 'classical',
    name: { en: 'Arpeggio', ru: 'Арпеджио' },
    tempo: 84,
    variations: [
      { rh: 'b4', lh: 'r' },
      { rh: 't2', lh: 'o' },
    ],
  },
  {
    id: 'waltz',
    family: 'classical',
    name: { en: 'Waltz', ru: 'Вальс' },
    tempo: 132,
    meter: '3/4',
    variations: [
      { rh: 'r1', lh: 'str' },
      { rh: 'b1', lh: 'alt' },
    ],
  },
]
