import { dataHook } from '@piano/ui/lib'

interface TilePlace {
  readonly section: number
  readonly index: number
}

const PLACE_HOOK = dataHook('place')
const placeKey = ({ section, index }: TilePlace) => `${section}-${index}`

export const CHART_HOOK = dataHook('chart')
export const tilePlace = (place: TilePlace) => PLACE_HOOK.on(placeKey(place))
export const tileAt = (place: TilePlace) => PLACE_HOOK.is(placeKey(place))
