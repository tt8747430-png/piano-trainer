import { choirVoiceOf } from '@/entities/piece'
import type { ReadPart } from '@/shared/lib/musicxml'

const initials = (text: string): string =>
  [...text.matchAll(/\p{L}+/gu)].map(([word]) => word.charAt(0).toLowerCase()).join('')

export function printedName({ name, sound }: Pick<ReadPart, 'name' | 'sound'>): string | undefined {
  if (sound === undefined || !sound.split(', ').every((each) => choirVoiceOf(each))) return name
  return name === undefined || initials(name) === initials(sound) ? sound : name
}
