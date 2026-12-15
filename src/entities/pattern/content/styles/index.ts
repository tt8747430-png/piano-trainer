import type { WrittenStyle } from '../../model/style-types'
import { BALLAD_STYLES } from './ballad'
import { GROOVE_STYLES } from './groove'
import { JAZZ_STYLES } from './jazz'
import { POP_STYLES } from './pop'

export const WRITTEN_STYLES: readonly WrittenStyle[] = [
  ...POP_STYLES,
  ...BALLAD_STYLES,
  ...GROOVE_STYLES,
  ...JAZZ_STYLES,
]
