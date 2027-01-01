import { expect, it } from 'vitest'
import { readMusicXml } from './read'

const words = (said: string) => `<words>${said}</words>`
const metronome = (speed: number) =>
  `<metronome><beat-unit>quarter</beat-unit><per-minute>${speed}</per-minute></metronome>`
const direction = (kinds: string, speed?: number) =>
  `<direction><direction-type>${kinds}</direction-type>${
    speed === undefined ? '' : `<sound tempo="${speed}"/>`
  }</direction>`
const sound = (speed: number) => `<sound tempo="${speed}"/>`

const partOf = (bars: readonly string[]) =>
  bars
    .map(
      (marks, at) =>
        `<measure number="${at + 1}">${
          at === 0
            ? '<attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>'
            : ''
        }${marks}<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note></measure>`,
    )
    .join('')

const scoreOf = (...parts: readonly (readonly string[])[]) =>
  readMusicXml(`<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0"><part-list>${parts
    .map((_, at) => `<score-part id="P${at}"><part-name>Part ${at}</part-name></score-part>`)
    .join('')}</part-list>${parts
    .map((bars, at) => `<part id="P${at}">${partOf(bars)}</part>`)
    .join('')}</score-partwise>`)

const changesIn = (...parts: readonly (readonly string[])[]) =>
  scoreOf(...parts).bars.map((bar) => bar.tempoChanges)

const OPENING = direction(metronome(120), 120)
const RIT = direction(words('rit.'))

it.each([
  ['a mark printed again after a rit.', [OPENING, RIT, OPENING], [{ tempo: 120 }]],
  [
    'words at the speed in force',
    [OPENING, direction(words('Con anima'), 120)],
    [{ tempo: 120, text: 'Con anima', wordOnly: true }],
  ],
  ['a speed only played, after a rit.', [OPENING, RIT, sound(120)], [{ tempo: 120, hidden: true }]],
  ['a speed only played, and already in force', [OPENING, sound(120)], undefined],
  ['a speed given with “a tempo”', [OPENING, RIT, direction(words('a tempo'), 120)], undefined],
  ['a speed given with the rit. itself', [OPENING, direction(words('rit.'), 120)], undefined],
])('reads %s', (_, bars, changes) => {
  expect(changesIn(bars).at(-1)).toEqual(changes)
})

it.each([
  ['a speed only played', sound(120), { tempoLook: 'words' }],
  ['a metronome mark', OPENING, {}],
])('opens with the words written beside %s', (_, before, look) => {
  const read = scoreOf([before + direction(words('Allegro'), 120)])
  expect(read).toMatchObject({ tempo: 120, tempoText: 'Allegro', ...look })
  expect(read.bars[0]?.tempoChanges).toBeUndefined()
})

it('reads tempi repeated in every part once', () => {
  const bars = [OPENING, '', direction(metronome(80), 80)]
  expect(changesIn(bars, bars)).toEqual([undefined, undefined, [{ tempo: 80 }]])
})

it.each([
  ['a metronome mark', OPENING, [{ tempo: 120 }]],
  ['a speed only played', sound(120), undefined],
])('opens at the first speed, unprinted, when it is %s in a later bar', (_, mark, change) => {
  const read = scoreOf(['', mark, sound(90)])
  expect(read).toMatchObject({ tempo: 120, tempoLook: 'hidden' })
  expect(read.bars.map((bar) => bar.tempoChanges)).toEqual([
    undefined,
    change,
    [{ tempo: 90, hidden: true }],
  ])
})
