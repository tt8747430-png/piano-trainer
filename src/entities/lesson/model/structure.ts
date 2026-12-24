import type { LocalText } from '@/shared/i18n'
import { C_MAJOR } from '@/shared/lib/music'
import type { LessonBlock } from './types'
export type InsertableBlock =
  | 'text'
  | 'subheading'
  | 'steps'
  | 'bullets'
  | 'table'
  | 'note'
  | 'rule'
  | 'chords'
  | 'notes'
  | 'progression'
  | 'grid'
  | 'scale'
  | 'interval'
  | 'voicings'
  | 'variants'
  | 'question'
  | 'link'
  | 'image'

const blank = { en: '', ru: '' }

export function blankBlock(
  kind: InsertableBlock,
  versionName: (n: number) => LocalText,
): LessonBlock {
  switch (kind) {
    case 'text':
      return { kind: 'text', text: blank }
    case 'subheading':
      return { kind: 'subheading', text: blank }
    case 'steps':
      return { kind: 'steps', steps: [blank] }
    case 'bullets':
      return { kind: 'bullets', bullets: [blank] }
    case 'table':
      return {
        kind: 'table',
        rows: [
          [blank, blank],
          [blank, blank],
        ],
      }
    case 'note':
      return { kind: 'note', text: blank }
    case 'rule':
      return { kind: 'note', rule: blank, text: blank }
    case 'chords':
      return { kind: 'chords', symbols: ['C', 'F', 'G'] }
    case 'notes':
      return { kind: 'notes', clef: 'treble', notes: 'C4 D4 E4 F4 G4' }
    case 'progression':
      return { kind: 'progression', numerals: 'I IV V I', key: C_MAJOR }
    case 'grid':
      return { kind: 'grid', quality: 'maj' }
    case 'scale':
      return { kind: 'scale', root: C_MAJOR.tonic, scale: 'major' }
    case 'interval':
      return { kind: 'interval', root: C_MAJOR.tonic, interval: 'P5' }
    case 'voicings':
      return { kind: 'voicings', voicings: [{ symbol: 'C', hands: 'C3 G3 | E4 G4' }] }
    case 'variants':
      return {
        kind: 'variants',
        variants: [
          {
            label: versionName(1),
            caption: blank,
            example: { kind: 'chords', symbols: ['C', 'F', 'G'] },
          },
          {
            label: versionName(2),
            caption: blank,
            example: { kind: 'chords', symbols: ['C', 'Am', 'F', 'G'] },
          },
        ],
      }
    case 'question':
      return { kind: 'question', ask: blank, answer: { chord: 'C' } }
    case 'link':
      return { kind: 'link', title: blank, target: { opens: 'chords', chord: 'C' } }
    case 'image':
      return { kind: 'image', src: '', alt: blank }
  }
}
