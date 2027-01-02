import type { ChordPlace } from '@piano/music/arrangement'
import { dataHook } from '@piano/ui/lib'

const PLACE_HOOK = dataHook('place')
const placeKey = ({ section, index }: ChordPlace) => `${section}-${index}`

export const CHART_HOOK = dataHook('chart')
export const tilePlace = (place: ChordPlace) => PLACE_HOOK.on(placeKey(place))
export const tileAt = (place: ChordPlace) => PLACE_HOOK.is(placeKey(place))
