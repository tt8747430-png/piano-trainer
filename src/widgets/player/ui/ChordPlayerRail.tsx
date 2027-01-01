import { Drum, FileText, KeyboardMusic, Music } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Rail, RailPanel } from '@piano/ui'
import { useKeyName } from '@piano/ui/lib'
import type { Chord } from '@piano/music'
import type { Style, StyleBook } from '@/entities/pattern'
import { useOpenShortcuts } from '@/features/shortcuts-help'
import { useSearchPalette } from '@/shared/lib'
import type { ChordTrackInHand } from '../model/use-chord-track'
import type { ChordPanel, ChordShow } from '../model/view'
import { ChartBody, FollowRow, StyleRows } from './ChordPlayerPanels'
import { KeyChords, type OfferedChords } from './KeyChords'

const RAIL: readonly {
  readonly panel: Exclude<ChordPanel, 'none'>
  readonly icon: typeof Music
}[] = [
  { panel: 'chords', icon: Music },
  { panel: 'styles', icon: Drum },
  { panel: 'arranger', icon: KeyboardMusic },
  { panel: 'chart', icon: FileText },
]

export function ChordPlayerRail({
  hand,
  panel,
  onPanel,
  keyChords,
  styles,
  arranger,
  chart,
}: {
  hand: ChordTrackInHand
  panel: ChordPanel
  onPanel(panel: ChordPanel): void
  keyChords: { readonly offered: OfferedChords; onAdd(chord: Chord): void }
  styles: { readonly book: StyleBook; readonly value: string; onChoose(style: Style): void }
  arranger: ReactNode
  chart: { readonly show: ChordShow; onShow(show: ChordShow): void }
}) {
  const { t } = useTranslation(['practice', 'common'])
  const palette = useSearchPalette()
  const openShortcuts = useOpenShortcuts()
  const keyName = useKeyName()
  const title = (each: Exclude<ChordPanel, 'none'>) =>
    each === 'chords'
      ? t('chordPlayer.keyChords', { key: keyName(hand.shown.key) })
      : t(`chordPlayer.rail.${each}`)
  return (
    <Rail
      id="chord-player-panels"
      label={t('common:panels')}
      places={RAIL.map((each) => ({
        value: each.panel,
        label: t(`chordPlayer.rail.${each.panel}`),
        icon: each.icon,
      }))}
      value={panel === 'none' ? null : panel}
      onValue={(next) => onPanel(next ?? 'none')}
      panel={
        panel === 'none' ? null : (
          <RailPanel title={title(panel)}>
            {panel === 'chords' ? (
              <KeyChords musicKey={hand.shown.key} {...keyChords} />
            ) : panel === 'styles' ? (
              <StyleRows {...styles} />
            ) : panel === 'arranger' ? (
              <>
                <FollowRow />
                {arranger}
              </>
            ) : (
              <ChartBody hand={hand} {...chart} />
            )}
          </RailPanel>
        )
      }
      search={{ onSearch: () => palette.open(), onShortcuts: openShortcuts }}
    />
  )
}
