import type { ExtraStaff } from '@piano/music'
import type { LocalText } from '@piano/ui/lib'
import unnamed from './unnamed-staves.json'

export function unnamedStaff(place: number): LocalText {
  const { en, ru } = place === 0 ? unnamed.first : unnamed.other
  const numbered = (words: string) => words.replace('{{n}}', String(place + 1))
  return { en: numbered(en), ru: numbered(ru) }
}

export const extraStaffName = ({ hand, side }: ExtraStaff): LocalText => unnamed.extra[hand][side]
