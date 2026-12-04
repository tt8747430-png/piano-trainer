import { accompanimentOptions, type PatternBook } from '@/entities/pattern'
import { fourToALine, wholeBar } from '@/entities/piece'
import { arrange, type Chart, type Performance } from '@/shared/lib/arrangement'
import {
  note,
  numeralChord,
  walkKeys,
  type ChordSize,
  type Key,
  type Numeral,
} from '@/shared/lib/music'
import type { ProgressionChoice } from './progression-choice'

export function progressionChart(
  numerals: readonly Numeral[],
  key: Key,
  chordSize: ChordSize,
): Chart {
  const bars = numerals.map((numeral) => wholeBar(numeralChord(numeral, key, chordSize)))
  return { key, meter: '4/4', sections: [{ lines: fourToALine(bars) }] }
}

function walkedChart(keys: readonly Key[], inKey: (key: Key) => Chart): Chart {
  return {
    key: { tonic: note('C'), minor: false },
    meter: '4/4',
    sections: keys.flatMap((key) => inKey(key).sections),
  }
}

export function arrangeProgression(choice: ProgressionChoice, book: PatternBook): Performance {
  const inKey = (key: Key) => progressionChart(choice.numerals, key, choice.chordSize)
  const chart = choice.walk
    ? walkedChart(walkKeys(choice.key, choice.walk), inKey)
    : inKey(choice.key)
  return arrange(chart, { tonic: chart.key.tonic, ...accompanimentOptions(book, choice) })
}
