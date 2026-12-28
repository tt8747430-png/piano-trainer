import { endingLabel, JUMP_TEXT, type BarMarks } from '@piano/music'

export interface BarRepeats {
  readonly opens: boolean
  readonly closes: boolean
}

export const NO_REPEATS: BarRepeats = { opens: false, closes: false }

export const barRepeats = (bar: BarMarks): BarRepeats => ({
  opens: bar.repeatStart === true,
  closes: bar.barline === 'repeat',
})

export const barRoad = (bar: BarMarks): readonly string[] =>
  [
    bar.ending !== undefined && endingLabel(bar),
    bar.segno && 'Segno',
    bar.coda && 'Coda',
    bar.times !== undefined && `×${bar.times}`,
    bar.toCoda && 'To Coda',
    bar.fine && 'Fine',
    bar.jump && JUMP_TEXT[bar.jump],
  ].filter((sign) => typeof sign === 'string')
