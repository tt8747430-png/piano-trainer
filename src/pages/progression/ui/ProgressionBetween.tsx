import type { ShownKeys } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { PASSING_CATEGORIES, chordSymbol, passingChords, type Chord, type Key } from '@piano/music'
import { Group } from '@piano/ui'
import { SuggestionCard } from './SuggestionCard'

export function ProgressionBetween({
  chords,
  musicKey,
  onShow,
}: {
  chords: readonly Chord[]
  musicKey: Key
  onShow: (shown: ShownKeys) => void
}) {
  const { t } = useTranslation('practice')
  const changed = chords.findIndex((chord, at) => {
    const next = chords[at + 1]
    return next !== undefined && chordSymbol(next) !== chordSymbol(chord)
  })
  const from = chords[changed]
  const to = chords[changed + 1]
  const ways = from && to ? passingChords(from, to, musicKey) : []
  const found = ways.length > 0
  return (
    <Group
      list={found}
      surface={found ? undefined : 'bare'}
      tag="h3"
      title={t('progressions.between.title')}
    >
      {from && to && found ? (
        PASSING_CATEGORIES.flatMap((category) =>
          ways.filter((way) => way.category === category),
        ).map((way) => (
          <SuggestionCard key={way.kind} way={way} from={from} to={to} onShow={onShow} />
        ))
      ) : (
        <p className="text-sm text-muted-foreground">{t('progressions.between.none')}</p>
      )}
    </Group>
  )
}
