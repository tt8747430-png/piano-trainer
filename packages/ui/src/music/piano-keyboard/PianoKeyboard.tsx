import { Piano3D } from '../piano-3d/Piano3D'
import { FlatKeys } from './FlatKeys'
import type { FlatView, KeysProps, StageView } from './keys-props'

export function PianoKeyboard({ view, ...keys }: KeysProps & { view: FlatView | StageView }) {
  return view.kind === '3d' ? <Piano3D {...keys} {...view} /> : <FlatKeys {...keys} {...view} />
}
