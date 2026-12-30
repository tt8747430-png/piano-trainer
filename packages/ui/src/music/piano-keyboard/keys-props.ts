import type { KeyRange, Midi } from '@piano/music'
import type { CameraAngle, NamedKeys } from '../../lib/keyboard-choices'
import type { PlayedMusic } from '../piano-3d/played-music'
import type { KeyStates } from './key-look'

export interface FlatView {
  readonly kind: '2d'
  readonly shows: KeyRange | undefined
  readonly leastKeyPx: number
}

export interface StageView {
  readonly kind: '3d'
  readonly angle: CameraAngle
  readonly music: PlayedMusic | undefined
  readonly onFlat: () => void
}

export interface KeysProps extends KeyStates {
  readonly fits: KeyRange
  readonly hands: boolean
  readonly namedKeys: NamedKeys
  readonly letters?: ReadonlyMap<Midi, string> | undefined
  readonly height?: number | undefined
  readonly onKeyPress: (key: Midi) => void
  readonly onKeyRelease?: ((key: Midi) => void) | undefined
}
