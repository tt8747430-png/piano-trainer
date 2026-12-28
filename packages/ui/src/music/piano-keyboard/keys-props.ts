import type { KeyRange, Midi } from '@piano/music'
import type { NamedKeys } from '../../lib/keyboard-choices'
import type { KeyStates } from './key-look'

export interface KeysProps extends KeyStates {
  readonly range: KeyRange
  readonly inView?: KeyRange | undefined
  readonly namedKeys: NamedKeys
  readonly fingers: boolean
  readonly letters?: ReadonlyMap<Midi, string> | undefined
  readonly height?: number | undefined
  readonly onKeyPress: (key: Midi) => void
  readonly onKeyRelease?: ((key: Midi) => void) | undefined
}
