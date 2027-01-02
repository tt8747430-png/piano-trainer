import { playersOf, ownStavesOf, type Draft, type Player, type StaffName } from '@/entities/piece'
import { sameValue } from '@/shared/lib'
import { isSingleStaff, staffPlace } from '@piano/music/notation'
import { instrumentInfo, type InstrumentId } from '../make-song'
import { knownInstrument, unnumbered } from './instrument-ranges'
import { changedThroughout } from './staves'

const numberedName = (name: StaffName, number: number | undefined): StaffName => {
  const said = (text: string) =>
    number === undefined ? unnumbered(text) : `${unnumbered(text)} ${number}`
  return typeof name === 'string' ? said(name) : { en: said(name.en), ru: said(name.ru) }
}

const singlePlaces = (player: Player) => ownStavesOf(player).filter(isSingleStaff).map(staffPlace)

function givenName(draft: Draft, player: Player): StaffName | undefined {
  const [place] = singlePlaces(player)
  if (place === undefined) return player.name ?? instrumentInfo('piano').name
  return player.name ?? draft.staves[place]?.name
}

export function playersNumbered(draft: Draft, instrument: InstrumentId | undefined): Draft {
  if (instrument === undefined) return draft
  const players = playersOf(draft)
  const alike = players.flatMap((player) => {
    const name = givenName(draft, player)
    return name !== undefined && knownInstrument(name) === instrument
      ? [{ id: player.id, places: singlePlaces(player), name }]
      : []
  })
  const names = new Map(
    alike.map(({ id, places, name }, at) => [
      id,
      { places, name: numberedName(name, alike.length > 1 ? at + 1 : undefined) },
    ]),
  )
  const numbered = changedThroughout(draft, (movement) => {
    const staves = movement.staves.map((staff, place) => {
      const given = [...names.values()].find(({ places }) => places.includes(place))
      return given && knownInstrument(staff.name) === instrument
        ? { ...staff, name: given.name }
        : staff
    })
    return sameValue(staves, movement.staves) ? movement : { ...movement, staves }
  })
  return {
    ...numbered,
    players: (draft.players ?? players).map((player) => {
      const given = names.get(player.id)
      if (!given) return player
      const { name: _was, ...nameless } = player
      return given.places.length === 0 && alike.length === 1
        ? nameless
        : { ...nameless, name: given.name }
    }),
  }
}
