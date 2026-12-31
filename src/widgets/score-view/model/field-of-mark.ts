import { CAESURAS, FERMATAS, SIDE_PEDALS, JAZZ_MARKS, TECHNIQUE_ARTICULATIONS } from '@piano/music'
import type { SheetField } from '@/features/edit-score'

const HOLDS: readonly string[] = [...FERMATAS, ...CAESURAS]
const TECHNIQUE_MARKS: readonly string[] = [
  ...TECHNIQUE_ARTICULATIONS,
  'expression',
  'pedal',
  ...SIDE_PEDALS,
]
const ORNAMENT_MARKS: readonly string[] = [...JAZZ_MARKS, 'ornament', 'arpeggio', 'glissando']

export function fieldOfMark(mark: { readonly kind: string }): SheetField | null {
  const { kind } = mark
  if (kind.startsWith('finger')) return { kind: 'fingering' }
  if (HOLDS.includes(kind) || kind.startsWith('breath')) return { kind: 'holds' }
  if (TECHNIQUE_MARKS.includes(kind)) return { kind: 'techniques' }
  if (ORNAMENT_MARKS.includes(kind)) return { kind: 'ornaments' }
  switch (kind) {
    case 'text':
    case 'figures':
    case 'dynamic':
      return { kind }
    case 'hairpin':
      return { kind: 'dynamic' }
    case 'bracket':
      return { kind: 'lineWords' }
    case 'octave':
      return { kind: 'clef' }
    default:
      return null
  }
}
