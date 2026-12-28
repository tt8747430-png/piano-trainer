import { useListFormat } from '@piano/ui/lib'
import { ChordFunctionTiles } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { chordSymbol, printedSymbol, rootMove } from '@piano/music'
import type { ProgressionPlayback } from './use-progression'

export function ProgressionFunctions({
  progression: { chords, playing, sounding, looping, onPlayChord },
}: {
  progression: ProgressionPlayback
}) {
  const { t } = useTranslation('music')
  const list = useListFormat()
  const stepAfter = (place: number) => {
    const from = chords[place]
    const to = chords[place + 1] ?? (looping ? chords[0] : undefined)
    if (!from || !to) return undefined
    const move = rootMove(from.chord.root, to.chord.root)
    return move ? t(`harmony.move.${move.by}.${move.down ? 'down' : 'up'}`) : t('harmony.move.same')
  }
  const tiles = chords.flatMap(({ chord, caption, symbol, role }, place) => {
    if (!role) return []
    const name = printedSymbol(symbol ?? chordSymbol(chord))
    const said = list([
      t(`harmony.role.${role.role}`),
      ...(role.colour ? [t(`harmony.colour.${role.colour}`)] : []),
    ])
    return [
      {
        place,
        numeral: caption,
        chord: name,
        role,
        label: t('harmony.chip', { numeral: caption ?? name, what: said }),
        move: stepAfter(place),
      },
    ]
  })
  const marked = tiles.findIndex(({ place }) => place === sounding)
  return (
    <ChordFunctionTiles
      label={t('harmony.roles')}
      chords={tiles}
      sounding={playing === null ? null : marked}
      chosen={playing === null ? marked : null}
      onPlay={(at) => {
        const tile = tiles[at]
        if (tile) onPlayChord(tile.place)
      }}
      legend
    />
  )
}
