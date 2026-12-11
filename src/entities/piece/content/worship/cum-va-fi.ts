import { definePiece } from '../../model/types'

const CLICHE_EM = 'Em@1-Em(maj7)@1-Em7@1-Em6@1'
const CLICHE_AM = 'Am@1-Am(maj7)@1-Am7@1-Am6@1'
const TURN = 'Em@2-Em/D#@2'
const MINOR_TWO_FIVE = 'Cmaj7 Am7@2-F#m7b5@2 B7@2-B7b9@2'

const walking = (end: string) => [
  'Em@2-Em/D@2 Am7@2-Am7/G@2 D/F#@2-D@2 G@2-G/B@2',
  'C@2-C/B@2 Am7@2-Am7/G@2 B7@2-B7sus4@1-B7@1 Em@2-Em/D@2',
  'Em@2-Em/D@2 Am7@2-Am7/G@2 D/F#@2-D@2 G@2-G/B@2',
  `C@2-C/B@2 Am7@2-Am7/G@2 B7@2-B7sus4@1-B7@1 ${end}`,
]

const dominants = (end: string) => [
  'Em@2-E7@2 Am@2-A7@2 D@2-D7@2 G@2-G7@2',
  'C Am B7 Em',
  'Em@2-E7@2 Am@2-A7@2 D@2-D7@2 G@2-G7@2',
  `C Am B7 ${end}`,
]

const twoFives = (end: string) => [
  'Em@2-Bm7b5@1-E7@1 Am7@2-Em7@1-A7@1 D@2-Am7@1-D7@1 G@2-Dm7@1-G7@1',
  'C Am B7 Em',
  'Em@2-Bm7b5@1-E7@1 Am7@2-Em7@1-A7@1 D@2-Am7@1-D7@1 G@2-Dm7@1-G7@1',
  `C Am B7 ${end}`,
]

const cliche = [
  `${CLICHE_EM} ${CLICHE_AM} D G`,
  `C ${CLICHE_AM} B7 ${CLICHE_EM}`,
  `${CLICHE_EM} ${CLICHE_AM} D G`,
  `C ${CLICHE_AM} B7 ${CLICHE_EM}`,
]

const minorTwoFiveOne = (end: string) => [
  'Em Am D G',
  `${MINOR_TWO_FIVE} Em`,
  'Em Am D G',
  `${MINOR_TWO_FIVE} ${end}`,
]

const growing = [
  `${CLICHE_EM} Am7@2-Em7@1-A7@1 D G@2-Dm7@1-G7@1`,
  `${MINOR_TWO_FIVE} Em`,
  `${CLICHE_EM} Am7@2-Em7@1-A7@1 D G@2-Dm7@1-G7@1`,
  `${MINOR_TWO_FIVE} ${TURN}`,
]

const everyChorus = (lines: (end: string) => readonly string[]) => ({
  2: lines(TURN),
  3: lines(TURN),
  6: lines('Em'),
  7: lines('Em'),
})

export default definePiece({
  id: 'cum-va-fi',
  kind: 'song',
  title: 'Cum va fi în cerul Tău, Părinte?',
  titleEn: 'What Will Your Heaven Be Like, Father?',
  titleRu: 'Каким будет небо Твоё, Отче?',
  credits: [{ role: 'words-and-music', names: 'Iemima Ianoș' }],
  note: {
    en: 'As Eben Ezer Timișoara sing it: verse 1, the chorus twice, an interlude, verse 2, the chorus twice.',
    ru: 'Как поёт церковь «Эбен-Эзер» в Тимишоаре: 1-й куплет, дважды припев, проигрыш, 2-й куплет, дважды припев.',
  },
  key: 'G',
  meter: '4/4',
  tempo: 123,
  pattern: 'ballad',
  harmonies: [
    {
      id: 'walking-bass',
      name: { en: 'Walking bass', ru: 'Ходячий бас' },
      sections: everyChorus(walking),
    },
    {
      id: 'secondary-dominants',
      name: { en: 'Secondary dominants', ru: 'Побочные доминанты' },
      sections: everyChorus(dominants),
    },
    {
      id: 'two-fives',
      name: { en: '2–5 into each chord', ru: '2–5 к каждому аккорду' },
      sections: everyChorus(twoFives),
    },
    {
      id: 'line-cliche',
      name: { en: 'Line cliché', ru: 'Линейное клише' },
      sections: everyChorus(() => cliche),
    },
    {
      id: 'minor-two-five-one',
      name: { en: 'Minor 2–5–1', ru: 'Минорный 2–5–1' },
      sections: everyChorus(minorTwoFiveOne),
    },
    {
      id: 'building-chorus',
      name: { en: 'Building chorus', ru: 'Нарастающий припев' },
      sections: { 2: walking(TURN), 3: growing },
    },
  ],
  sections: [
    {
      kind: 'intro',
      lines: ['G-D/F# Em-D C C@3-G/B@1', 'Am Am7/G Dsus4-D D D@2-D7@2'],
    },
    {
      kind: 'verse',
      n: 1,
      lines: [
        'G-D/F# Em-D Cmaj7 Cmaj7@3-G/B@1',
        'Am7 Am7@3-Am7/G@1 D D@2-D7@2',
        'G-D/F# Em7-D/F# Cmaj7 Cmaj7@3-G/B@1',
        'Am7 Am7@3-F#m7b5@1 B7 B7@2-B7sus4@1-B7@1 B7',
      ],
    },
    {
      kind: 'chorus',
      pattern: 'r2',
      lines: ['Em Am D G', 'C Am B7 Em', 'Em Am D G', 'C Am B7 Em@2-Em/D#@2'],
    },
    {
      kind: 'chorus',
      pattern: 'r2',
      lines: ['Em Am D G', 'C Am B7 Em', 'Em Am D G', 'C Am B7 Em@2-Em/D#@2'],
    },
    {
      kind: 'interlude',
      lines: ['Em Am D G', 'C Am B7 Em Em-D'],
    },
    {
      kind: 'verse',
      n: 2,
      lines: [
        'G G-D/F# Cmaj9 Cmaj9@3-Cmaj7/B@1',
        'Am7 Am7@2-Am7/G@2 D D@2-D7@2',
        'G G-D/F# Cmaj9 Cmaj9@3-Cmaj7/B@1',
        'Am7 Am7@2-F#m7b5@2 B7 B7@2-B7sus4@1-B7@1 B7',
      ],
    },
    {
      kind: 'chorus',
      pattern: 'r2',
      lines: ['Em Am D G', 'C Am B7 Em', 'Em Am D G', 'C Am B7 Em'],
    },
    {
      kind: 'chorus',
      last: true,
      pattern: 'r2',
      lines: ['Em Am D G', 'C Am B7 Em', 'Em Am D G', 'C Am B7 Em'],
    },
    {
      kind: 'ending',
      lines: ['Cmaj7 Em |.'],
    },
  ],
  hands: {
    rh:
      'D4+G4+B4/1[mf] B4/.5 A4/1.5 A4/.5 G4/1.5 | r/1 G4/.5[mp] F#4/1.5 F#4/1 | E4/8 | r/4 |' +
      'C4/1.5 D4/1.5 E4/5 | r/4 | D4/1.5 E4/1.5 F#4/.5 D4+F#4/4.5 | r/4 | A3+D4+F#4/2 A3+C4+F#4/2 |' +
      'D4+B4/1 B4/.5 D4+A4/1.5 A4/.5 D4+G4/1.5 | r/1 G4/.5 D4+F#4/1 F#4/1 D4/.5 | C4+E4/1 E4/.5 B3/1.5 G3/1 |' +
      'r/.5 B3/3 C4/.5 | G3+C4/1 D4/.5 G3+C4+D4/1.5 E4/.5 G3+C4+E4/4 | r/3.5 D4/.5 |' +
      'G3+A3+D4/1 E4/.5 A3+C4+E4/1.5 F#4/.5 A3+D4+F#4/4 | r/2 F#3+C4/1.5 D4/.5 |' +
      'G4+B4/1 B4/.5 D4+F#4+A4/1.5 A4/.5 B3+E4+G4/2 | r/1.5 F#4/.5 D4+F#4+A4/1.5 G4/.5 |' +
      'G3+B3+E4/1 G3+B3+E4/6.5 | r/3.5 C4/.5 | G3+C4/1 D4/.5 G3+C4+D4/1.5 E4/.5 A3+C4+E4/4 | r/3.5 B3/.5 |' +
      'A3+D#4/1[mf] E4/.5 A3+C#4+E4/1.5 F#4/.5 A3+B3+D#4+F#4/2.5 | r/2 A3+B3+E4/1 A3+B3+D#4/1 |' +
      'r/2 B4/.5 A4/.5 G4/.5 F#4/.5 | G3+B3+E4/1 B3+E4+G4+B4/1 B3+E4+A4/.5 G4/.5 E4/.5 C4+E4+A4+C5/2 |' +
      'r/1.5 C4+E4+A4+C5/.5 C4+E4+A4+C5/.5 B4/.5 A4/.5 G4/.5 |' +
      'F#3+A3+D4/1 A3+D4+F#4+A4/1 A3+D4+G4/.5 F#4/.5 D4/.5 B3+D4+G4+B4/2.5 |' +
      'r/2 B3+D4+G4/.5 F#4/.5 E4/.5 D4/.5 |' +
      'E3+G3+C4/1 G3+C4+E4+G4/1 G3+C4+F#4/.5 E4/.5 C4/.5 A3+C4+E4+A4/2.5 |' +
      'r/2 C4+E4+A4/.5 G4/.5 F#4/.5 E4/.5 |' +
      'D#3+A3+B3/1 B3+D#4+F#4+A4/1 B3+D#4+G4/.5 F#4/.5 E4/.5 G3+B3+E4/2.5 |' +
      'r/2 E4+G4+B4/.5 A4/.5 G4/.5 F#4/.5 |' +
      'G3+B3+E4/1 B3+E4+G4+B4/1 B3+E4+A4/.5 G4/.5 E4/.5 C4+E4+A4+C5/2.5 |' +
      'r/2 C4+E4+A4+C5/.5 B4/.5 A4/.5 G4/.5 |' +
      'F#3+A3+D4/1 A3+D4+F#4+A4/1 A3+D4+G4/.5 F#4/.5 D4/.5 B3+D4+G4+B4/2.5 |' +
      'r/2 B3+D4+G4/.5 F#4/.5 E4/.5 D4/.5 |' +
      'E3+G3+C4/1 G3+C4+E4+G4/1 G3+C4+F#4/.5 E4/.5 C4/.5 A3+C4+E4+A4/2.5 |' +
      'r/2 C4+E4+A4/.5 G4/.5 F#4/.5 E4/.5 |' +
      'D#3+A3+B3/1 A3+B3+D#4+F#4+A4/1 B3+D#4+G4/.5 F#4/.5 E4/.5 G3+B3+E4/2.5 |' +
      'r/2 E4+G4+B4/.5 A4/.5 G4/.5 F#4/.5 | G3+B3+E4/1 B3+E4+G4+B4/1 B3+E4+A4/.5 G4/.5 E4/.5 C4+E4+A4+C5/2 |' +
      'r/1.5 C4+E4+A4+C5/1 B4/.5 A4/.5 G4/.5 |' +
      'F#3+A3+D4/1 A3+D4+F#4+A4/1 A3+D4+G4/.5 F#4/.5 D4/.5 B3+D4+G4+B4/2.5 |' +
      'r/2 B3+D4+G4/.5 F#4/.5 E4/.5 D4/.5 |' +
      'E3+G3+C4/1 G3+C4+E4+G4/1 G3+C4+F#4/.5 E4/.5 C4/.5 A3+C4+E4+A4/2.5 |' +
      'r/2 C4+E4+A4/.5 G4/.5 F#4/.5 E4/.5 |' +
      'D#3+A3+B3/1 A3+B3+D#4+F#4+A4/1 B3+D#4+G4/.5 F#4/.5 E4/.5 G3+B3+E4/2.5 |' +
      'r/2 E4+G4+B4/.5 A4/.5 G4/.5 F#4/.5 |' +
      'G3+B3+E4/1 B3+E4+G4+B4/1 B3+E4+A4/.5 G4/.5 E4/.5 C4+E4+A4+C5/2.5 | r/2 E4+A4+C5/.5 B4/.5 A4/.5 G4/.5 |' +
      'F#3+C4+D4/1 C4+D4+F#4+A4/1 C4+D4+G4/.5 F#4/.5 D4/.5 B3+D4+G4+B4/2.5 |' +
      'r/2 B3+D4+G4/.5 F#4/.5 E4/.5 D4/.5 |' +
      'E3+G3+C4/1 G3+C4+E4+G4/1 G3+C4+F#4/.5 E4/.5 C4/.5 A3+C4+E4+A4/2.5 |' +
      'r/2 C4+E4+A4/.5 G4/.5 F#4/.5 E4/.5 |' +
      'D#3+A3+B3/1[mp] A3+B3+D#4+F#4+A4/1 B3+D#4+G4/.5 F#4/.5 E4/.5 G3+B3/4.5 E4/2.5@4.5 |' +
      'r/2 E4+G4+B4/.5 A4/.5 G4/.5 F#4/.5 | E4+G4+B4/3 A4/.5 C4+E4+G4/1.5 | r/1 A4/7:3 E4/1:3 G4/1:3 |' +
      'D4+F#4+B4/.5 D4+F#4+A4/3 F#4/.5 | B3+D4+G4/1 D4/1:3 B3/1:3 D4/5:6 E4/1.5 |' +
      'r/1:3 B3/1:3 C4/1:3 E4/1:3 G4/1:3 B4/1:3 E4+G4+D5/.5 C5/.5 B4/1:6 C5/1:6 B4/1:6 C4+E4+A4/1.5 |' +
      'r/1 B4/.5 C4+E4+G4/1.5 A4/.5 A3+D#4+F#4/1 |' +
      'r/.5 E4/5:6 F#4/1:3 E4/1:3 D#4/1:3 B3/1:3 A3/1:3 G3/1:3 F#3/1:3 E3/13:3 | r/4 |' +
      'G3+B3+E4/2[mf] A3+D4+F#4/2 | D4+G4+B4/1[mp] D4+G4+B4/.5 C4+E4+A4/1.5 C4+E4+A4/.5 B3+D4+G4/1.5 |' +
      'r/1 B3+D4+G4/.5 A3+D4+F#4/2 D4/.5 | G3+C4+E4/1 G3+C4+E4/6.5 | r/3.5 B3/.5 |' +
      'A3+C4/1[mf] D4/.5 A3+C4+D4/1.5 E4/.5 A3+C4+E4/4 | r/3.5 D4/.5 |' +
      'F#3+A3+D4/1 E4/.5 A3+D4+E4/1.5 F#4/.5 A3+D4+F#4/4.5 | r/2 F#3+C4/2 |' +
      'D4+G4+B4/1[mp] D4+G4+B4/.5 C4+E4+A4/1.5 C4+E4+A4/.5 B3+D4+G4/2 | r/1.5 F#4/.5 B3+D4+A4/1.5 G4/.5 |' +
      'G3+C4+E4/1 G3+C4+E4/6.5 | r/3.5 B3/.5 | E3+A3+C4/1 D4/.5 A3+C4+D4/1.5 E4/.5 A3+C4+E4/4 | r/3.5 E4/.5 |' +
      'A3+B3+D#4/1 E4/.5 A3+B3+E4/1.5 F#4/.5 A3+B3+D#4+F#4/2.5 | r/2 A3+B3+E4/1 A3+B3+D#4/1 |' +
      'A3+B3+D#4+F#4/2 D#4+F#4+B4/.5 A4/.5 B3+D#4+G4/.5 F#4/.5 |' +
      'G3+B3+E4/1 E4+G4+B4/1 B3+E4+A4/.5 G4/.5 E4/.5 E4+A4+C5/2 | r/1.5 E4+A4+C5/1 B4/.5 C4+E4+A4/.5 G4/.5 |' +
      'F#3+A3+D4/1 D4+F#4+A4/1 A3+D4+G4/.5 F#4/.5 D4/.5 D4+G4+B4/2.5 |' +
      'r/2 B3+D4+G4/.5 F#4/.5 B3+E4/.5 D4/.5 | E3+G3+C4/1 C4+E4+G4/1 C4+F#4/.5 E4/.5 C4/.5 C4+E4+A4/2.5 |' +
      'r/2 C4+E4+A4/.5 G4/.5 C4+F#4/.5 E4/.5 |' +
      'B3/1 B3+D#4+F#4+A4/1 B3+D#4+G4/.5 F#4/.5 B3+E4/.5 G3+B3+E4/2.5 |' +
      'r/2 E4+B4/.5 A4/.5 B3+E4+G4/.5 F#4/.5 | G3+B3+E4/1 E4+G4+B4/1 B3+E4+A4/.5 G4/.5 E4/.5 E4+A4+C5/2.5 |' +
      'r/2 E4+A4+C5/.5 B4/.5 C4+E4+A4/.5 G4/.5 |' +
      'F#3+A3+D4/1 D4+F#4+A4/1 A3+D4+G4/.5 F#4/.5 D4/.5 D4+G4+B4/2.5 |' +
      'r/2 B3+D4+G4/.5 F#4/.5 B3+E4/.5 D4/.5 | E3+G3+C4/1 C4+E4+G4/1 C4+F#4/.5 E4/.5 C4/.5 C4+E4+A4/2.5 |' +
      'r/2 C4+E4+A4/.5 G4/.5 C4+F#4/.5 E4/.5 |' +
      'B3/1 B3+D#4+F#4+A4/1 B3+D#4+G4/.5 F#4/.5 B3+E4/.5 G3+B3+E4/2.5 | r/2 B4/.5 A4/.5 G4/.5 F#4/.5 |' +
      'E4/1 B4/1 A4/.5 G4/.5 E4/.5 E4+A4+C5/2.5 | r/2 C5/.5 B4/.5 A4/.5 G4/.5 |' +
      'D4/1 A4/1 G4/.5 F#4/.5 D4/.5 D4+G4+B4/2.5 | r/2 G4/.5 F#4/.5 E4/.5 D4/.5 |' +
      'C4/1 C4+E4+G4/1 C4+F#4/.5 E4/.5 C4/.5 C4+E4+A4/2.5 | r/2 C4+E4+A4/.5 G4/.5 F#4/.5 E4/.5 |' +
      'B3/1 D#4+F#4+A4/1 B3+D#4+G4/.5 F#4/.5 E4/.5 G3+B3+E4/2.5 | r/2 B4/.5 A4/.5 G4/.5 F#4/.5 |' +
      'E4/1 B4/1 A4/.5 G4/.5 E4/.5 E4+A4+C5/2.5 | r/2 C5/.5 B4/.5 A4/.5 G4/.5 |' +
      'D4/1 A4/1 G4/.5 F#4/.5 D4/.5 D4+G4+B4/2.5 | r/2 G4/.5 F#4/.5 E4/.5 D4/.5 |' +
      'C4/1 C4+E4+G4/1 C4+F#4/.5 E4/.5 C4/.5 C4+E4+A4/2.5 | r/2 C4+E4+A4/.5 G4/.5 F#4/.5 E4/.5 |' +
      'B3/1 D#4+F#4+A4/1 B3+D#4+G4/.5 F#4/.5 E4/.5 G3+B3+E4/2.5 | r/2 B4/.5 A4/.5 G4/.5 F#4/.5 |' +
      'G3+B3+E4/4[p] | G3+B3+E4/4[arp]',
    lh:
      'G3/.5 D4/1.5 F#3/.5 D4/1.5 | E3/.5 B3/1.5 D3/.5 A3/1 G3/.5 | C3/.5 G3/1.5 C3/.5 G3/1.5 |' +
      'C3/.5 G3/1.5 C3/.5 G3/.5 B2/1 | A2/.5 E3/1.5 A2/.5 G3/1.5 | G2/.5 E3/1.5 G2/.5 E3/1.5 |' +
      'D3/.5 G3/1.5 D3/.5 F#3/1.5 | D3/.5 A3/1.5 D3/.5 F#3/1.5 | D2+A2/4 |' +
      'G2/.5 D3/.5 B3/1 F#2/.5 D3/.5 F#3/1 | E2/.5 B2/.5 G3/1 D2/.5 A2/.5 F#3/1 | C2/.5 G2/.5 E3/3 |' +
      'C2/.5 G2/.5 E3/2 B1/.5 G2/.5 | A1/.5 E2/.5 C3/3 | A1/.5 E2/.5 C3/2 G2/.5 E3/.5 | D2/.5 A2/.5 F#3/3 |' +
      'D2/.5 A2/.5 F#3/1 D2/.5 A2/.5 F#3/1 | G2/.5 D3/.5 B3/1 F#2/.5 D3/.5 F#3/1 |' +
      'E2/.5 B2/.5 G3/1 F#2/.5 D3/.5 F#3/1 | C2/.5 G2/.5 E3/3 | C2/.5 G2/.5 E3/2 B1/.5 G2/.5 |' +
      'A1/.5 E2/.5 C3/3 | A1/.5 E2/.5 C3/2 F#2/.5 C3/.5 | B1/.5 F#2/.5 D#3/3 |' +
      'B1/.5 F#2/.5 D#3/1 B1/.5 F#2/.5 B1/.5 F#2/.5 | B1/.5 F#2/.5 D#3/3 | E1+E2/1.5 B2/.5 E2+E3/2 |' +
      'A1+A2/1 E3+A3/1 A1+A2/2 | D1+D2/1.5 A2/.5 D2+D3/2 | G1+G2/1 D3+G3/1 G1+G2/2 |' +
      'C1+C2/1.5 G2/.5 C2+C3/2 | A1+A2/1 C3+E3/1 A1+A2/2 | B0+B1/1.5 F#2/.5 B1+B2/2 |' +
      'E1+E2/1 B2+E3/1 E1+E2/2 | E1+E2/1.5 B2/.5 E2+E3/2 | A1+A2/1 E3+A3/1 A1+A2/2 |' +
      'D1+D2/1.5 A2/.5 D2+D3/2 | G1+G2/1 D3+G3/1 G1+G2/2 | C1+C2/1.5 G2/.5 C2+C3/2 |' +
      'A1+A2/1 C3+E3/1 A1+A2/2 | B1+B2/2 B1+B2/2 | E1+E2/1 B2+E3/1 D#1+D#2/1 B2+D#3/1 |' +
      'E1+E2/1 E3/.5 B2/.5 E2+E3/2 | A1+A2/1 E3+A3/1 A1+A2/2 | D1+D2/1.5 A2/.5 D2+D3/2 |' +
      'G1+G2/1 D3+G3/1 G1+G2/2 | C1+C2/1.5 G2/.5 C2+C3/2 | A1+A2/1 C3+E3/1 A1+A2/2 | B1+B2/2 B1+B2/2 |' +
      'E1+E2/1 B2+E3/1 E1+E2/2 | E1+E2/1 E3/.5 B2/.5 E2+E3/2 | A1+A2/1 E3+A3/1 A1+A2/2 |' +
      'D1+D2/1 D3/.5 A2/.5 D2+D3/2 | G1+G2/1 D3+G3/1 G1+G2/2 | C1+C2/1 C3/.5 G2/.5 C2+C3/2 |' +
      'A1+A2/1 E3/1 A1+A2/2 | B1+B2/2 B1+B2/2 | E1+E2/1 B2+E3/1 D#1+D#2/1 B2+D#3/1 |' +
      'E1+E2/1 B2+E3/1 E1+E2/1 B2+E3/1 | A1+A2/1 E3+A3/1 A1+A2/1 E3+A3/1 | D1+D2/1 A2+D3/1 D1+D2/1 A2+D3/1 |' +
      'G1+G2/1 D3+G3/1 G1+G2/.5 A1+A2/.5 G1+G2/.5 A1+A2/.5 | C1+C2/1 G2+C3/1 C1+C2/1 G2+C3/1 |' +
      'A1+A2/1 E3+A3/1 A1+A2/1 E3+A3/1 | B1+B2/1 D#3+F#3/1 B1+B2/1 D#3/1 | E1+E2/1 E2+B2/1 E1+E2/1 E2+B2/1 |' +
      'E1+E2/2 D3/.5 A2/.5 D2/1 | G2/.5 D3/.5 B3/.5 D3/.5 G2/.5 D3/.5 B3/.5 D3/.5 |' +
      'G2/.5 D3/.5 B3/.5 D3/.5 F#2/.5 D3/.5 F#3/.5 D3/.5 | C2/.5 G2/.5 E3/.5 G2/.5 C2/.5 G2/.5 E3/.5 G2/.5 |' +
      'C2/.5 G2/.5 E3/.5 G2/.5 C2/.5 G2/.5 B1/.5 G2/.5 | A1/.5 E2/.5 C3/.5 E2/.5 A1/.5 E2/.5 C3/.5 E2/.5 |' +
      'A1/.5 E2/.5 C3/.5 E2/.5 G2/.5 C3/.5 E3/.5 C3/.5 | D2/.5 A2/.5 F#3/.5 A2/.5 D2/.5 A2/.5 F#3/.5 A2/.5 |' +
      'D2/.5 A2/.5 F#3/.5 A2/.5 D2/.5 A2/.5 F#3/.5 A2/.5 | G2/.5 D3/.5 B3/.5 D3/.5 G2/.5 D3/.5 B3/.5 D3/.5 |' +
      'G2/.5 D3/.5 B3/.5 D3/.5 F#2/.5 D3/.5 F#3/.5 D3/.5 | C2/.5 G2/.5 E3/.5 G2/.5 C2/.5 G2/.5 E3/.5 G2/.5 |' +
      'C2/.5 G2/.5 E3/.5 G2/.5 C2/.5 G2/.5 B1/.5 G2/.5 | A1/.5 E2/.5 C3/.5 E2/.5 A1/.5 E2/.5 C3/.5 E2/.5 |' +
      'A1/.5 E2/.5 C3/.5 E2/.5 F#2/.5 C3/.5 A3/.5 C3/.5 |' +
      'B1/.5 F#2/.5 D#3/.5 F#2/.5 B1/.5 F#2/.5 D#3/.5 F#2/.5 |' +
      'B1/.5 F#2/.5 D#3/.5 F#2/.5 B1/.5 F#2/.5 B1/.5 F#2/.5 |' +
      'B1/.5 F#2/.5 D#3/.5 F#2/.5 B1/.5 F#2/.5 D#3/.5 F#2/.5 | E2+E3/1.5 B2/.5 E2+E3/1 B2+G3/1 |' +
      'A1+A2/1.5 E2/.5 A1+A2/1 E2+C3/1 | D2+D3/1.5 A2/.5 D2+D3/1 A2+F#3/1 | G2+G3/1.5 D3/.5 G2+G3/1 D3+B3/1 |' +
      'C2+C3/1.5 G2/.5 C2+C3/1 G2+E3/1 | A1+A2/1.5 E2/.5 A1+A2/1 E2+C3/1 |' +
      'B1+B2/1.5 F#2/.5 B1+B2/1 F#2+D#3/1 | E2+E3/1.5 B2/.5 E2+E3/1 B2+G3/1 |' +
      'E2+E3/1.5 B2/.5 E2+E3/1 B2+G3/1 | A1+A2/1.5 E2/.5 A1+A2/1 E2+C3/1 | D2+D3/1.5 A2/.5 D2+D3/1 A2+F#3/1 |' +
      'G2+G3/1.5 D3/.5 G2+G3/1 D3+B3/1 | C2+C3/1.5 G2/.5 C2+C3/1 G2+E3/1 | A1+A2/1.5 E2/.5 A1+A2/1 E2+C3/1 |' +
      'B1+B2/1.5 F#2/.5 B1+B2/1 F#2+D#3/1 | E1+E2/1 B2+E3/.5 E1+E2/.5 B1+B2/.5 A1+A2/.5 G1+G2/.5 F#1+F#2/.5 |' +
      'E1+E2/1 E3/.5 G3/2.5 | A2/1 E3/.5 G3/2.5 | D3/1 F#3/.5 G3/2.5 | G2/1 D3/.5 G3/2.5 |' +
      'C3/1 G3/.5 C3/2.5 | A2/1 E3/.5 G3/2.5 | B2/1 F#3/.5 A3/2 r/.5 | E2/1 B2/.5 E3/2.5 | E2/1 E3/.5 G3/2.5 |' +
      'A2/1 E3/.5 G3/2.5 | D3/1 F#3/.5 G3/2.5 | G2/1 D3/.5 G3/2.5 | C3/1 G3/.5 C3/2.5 | A2/1 E3/.5 G3/2.5 |' +
      'B2/1 F#3/.5 A3/2 r/.5 | E2/1 B2/.5 E3/2.5 | C2+G2+C3/4 | E2+B2+E3/4',
  },
  lyrics: [
    '~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ Cum va fi în ce- rul Tău, Pă- rin- te_ ~ ~ ~ Cu sla- vă îm- bră- cat, pe tron în- co- ro- nat, ~ Cu străzi de‿a- ur și po- doa- be sfin- te?_ Mi-e dor de a- cea zi în ca- re‿o să re- vii! ~ ~ ~ ~ ~ ~ ~ Ce- rul și pă- mân- tul,_ tot va fi nou; Cu în- ge- rii noi vom cân- ta‿în e- cou. Vom stri- ga toți: „Sfânt, Sfânt, Sfânt es- te‿A- cel Ce S-a dat ca mân- tu- i- re să‿a- vem!” Iar a- poi, la ma- să,‿în cer toți vom sta, Căci I- sus ne va lu- a‿în sla- va Sa. Nu va fi a- pus de soa- re a- tunci, Căci pe veș- ni- ci- e,‿în rai vom fi duși. Ce- rul și pă- mân- tul, tot va fi nou; Cu în- ge- rii noi vom cân- ta‿în e- cou. Vom stri- ga toți: „Sfânt, Sfânt, Sfânt es- te‿A- cel Ce S-a dat ca mân- tu- i- re să‿a- vem!” Iar a- poi, la ma- să,‿în cer toți vom sta, Căci I- sus ne va lu- a‿în sla- va Sa. Nu va fi a- pus de soa- re a- tunci, Căci pe veș- ni- ci- e,‿în rai vom fi duși. ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ Câr- ma vie- ții noas- tre ești, I- su- se, Chiar când plo- uă cum- plit! Me- reu ne-ai în- so- țit: ~ Nor pe timp de zi și foc în noap- te; Me- reu ne-ai în- dru- mat spre lo- cul mi- nu- nat! ~ ~ ~ ~ ~ ~ ~ ~ Ce- rul și pă- mân- tul, tot va fi nou; Cu în- ge- rii noi vom cân- ta‿în e- cou. Vom stri- ga toți: „Sfânt, Sfânt, Sfânt es- te‿A- cel Ce S-a dat ca mân- tu- i- re să‿a- vem!” Iar a- poi, la ma- să,‿în cer toți vom sta, Căci I- sus ne va lu- a‿în sla- va Sa. Nu va fi a- pus de soa- re a- tunci, Căci pe veș- ni- ci- e,‿în rai vom fi duși. Ce- rul și pă- mân- tul, tot va fi nou; Cu în- ge- rii noi vom cân- ta‿în e- cou. Vom stri- ga toți: „Sfânt, Sfânt, Sfânt es- te‿A- cel Ce S-a dat ca mân- tu- i- re să‿a- vem!” Iar a- poi, la ma- să,‿în cer toți vom sta, Căci I- sus ne va lu- a‿în sla- va Sa. Nu va fi a- pus de soa- re a- tunci, Căci pe veș- ni- ci- e,‿în rai vom fi duși.',
  ],
})
