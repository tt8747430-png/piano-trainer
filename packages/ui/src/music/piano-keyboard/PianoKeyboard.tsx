import type { CameraAngle, NamedKeys, PianoView } from '../../lib/keyboard-choices'
import { draws3D } from '../piano-3d/draws-3d'
import { Piano3D } from '../piano-3d/Piano3D'
import type { PlayedMusic } from '../piano-3d/played-music'
import { FlatKeys } from './FlatKeys'
import type { KeysProps } from './keys-props'

interface PianoKeyboardProps extends Omit<KeysProps, 'namedKeys' | 'fingers'> {
  readonly view?: PianoView
  readonly hands?: boolean
  readonly angle?: CameraAngle
  readonly namedKeys?: NamedKeys
  readonly music?: PlayedMusic | undefined
  readonly narrow?: boolean | undefined
  readonly onView?: ((view: PianoView) => void) | undefined
}

export function PianoKeyboard({
  view = '2d',
  hands = false,
  angle = 'seat',
  namedKeys = 'c',
  music,
  narrow,
  onView,
  ...keys
}: PianoKeyboardProps) {
  return view === '3d' && draws3D() ? (
    <Piano3D
      {...keys}
      namedKeys={namedKeys}
      hands={hands}
      angle={angle}
      music={music}
      onFlat={() => onView?.('2d')}
    />
  ) : (
    <FlatKeys {...keys} namedKeys={namedKeys} fingers={hands} narrow={narrow} />
  )
}
