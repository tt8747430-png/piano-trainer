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
  return (known ?? numeralsLine(parseNumerals(line) ?? [])).slice(0, PROGRESSION_NAME_MAX)
}
