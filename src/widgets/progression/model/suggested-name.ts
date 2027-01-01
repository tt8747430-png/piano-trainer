import {
  catalogProgressionOfLine,
  PROGRESSION_NAME_MAX,
  type Progression,
} from '@/entities/progression-library'
import { numeralsLine, parseNumerals } from '@piano/music'

export function suggestedName(
  line: string,
  minor: boolean,
  locale: keyof Progression['name'],
): string {
  const known = catalogProgressionOfLine(line, minor)?.name[locale]
  if (known !== undefined) return known.slice(0, PROGRESSION_NAME_MAX)
  const numerals = parseNumerals(line) ?? []
  return numeralsLine(
    numerals.filter(
      (_, at) => numeralsLine(numerals.slice(0, at + 1)).length <= PROGRESSION_NAME_MAX,
    ),
  )
}
