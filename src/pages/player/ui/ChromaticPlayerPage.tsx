import { PAGE_TILES } from '@piano/ui/music'
import { useUp } from '@piano/ui/lib'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { CHROMATIC } from '@/features/playback'
import { useSetSearch } from '@/shared/lib'
import { pitchClassOf, printedChord, qualityRootSpelling } from '@piano/music'
import type { ChromaticSearch } from '../model/chromatic-search'
import { useChromaticPlayer } from '../model/use-chromatic-player'
import { ChromaticSetup } from './ChromaticSetup'
import { PatternRunSettings } from './PatternRunSettings'
import { RunLayout } from './RunLayout'

export function ChromaticPlayerPage() {
  const { t } = useTranslation('player')
  const search = useSearch({ from: '/shell/play/chromatic' })
  const close = useUp()
  const setSearch = useSetSearch<ChromaticSearch>()
  const { choice, performance, player, changeSetup } = useChromaticPlayer(search, setSearch)
  const from = pitchClassOf(choice.root)
  const chords = choice.chords
    .map((quality) => printedChord({ root: qualityRootSpelling(from, quality), quality }))
    .join(' · ')
  return (
    <RunLayout
      tile={PAGE_TILES.chords}
      title={t(choice.direction === 'fifths' ? 'chromatic.fifths' : 'chromatic.title', { chords })}
      onClose={close}
      view={search}
      player={player}
      performance={performance}
      keys={Math.round(performance.chords.length / Math.max(1, choice.chords.length))}
      setup={<ChromaticSetup choice={choice} onChange={changeSetup} />}
      settings={
        <PatternRunSettings
          figures={choice}
          fit={CHROMATIC.fit}
          swing={search.swing}
          onFigures={changeSetup}
          onSwing={player.setSwing}
        />
      }
    />
  )
}
