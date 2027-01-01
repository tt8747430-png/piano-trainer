import { PAGE_TILES } from '@piano/ui/music'
import { useUp, useKeyName } from '@piano/ui/lib'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSetSearch } from '@/shared/lib'
import { numeralText, walkKeys } from '@piano/music'
import type { ProgressionSearch } from '../model/progression-search'
import { useProgressionPlayer } from '../model/use-progression-player'
import { ProgressionSetup } from './ProgressionSetup'
import { PatternRunSettings } from './PatternRunSettings'
import { RunLayout } from './RunLayout'

export function ProgressionPlayerPage() {
  const { t } = useTranslation('player')
  const search = useSearch({ from: '/shell/play/progression' })
  const setSearch = useSetSearch<ProgressionSearch>()
  const { choice, performance, player, fit, changeSetup } = useProgressionPlayer(search, setSearch)
  const close = useUp()
  const keyName = useKeyName()
  const named = { numerals: choice.numerals.map(numeralText).join(' – '), key: keyName(choice.key) }
  return (
    <RunLayout
      tile={PAGE_TILES.progressions}
      title={t('progression.title', named)}
      onClose={close}
      view={search}
      player={player}
      performance={performance}
      keys={choice.walk ? walkKeys(choice.key, choice.walk).length : 1}
      setup={<ProgressionSetup choice={choice} onChange={changeSetup} />}
      settings={
        <PatternRunSettings
          figures={choice}
          fit={fit}
          swing={search.swing}
          onFigures={changeSetup}
          onSwing={player.setSwing}
        />
      }
    />
  )
}
