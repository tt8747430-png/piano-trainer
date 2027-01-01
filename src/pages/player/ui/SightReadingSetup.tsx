import { Choice, Group, Picker, Row } from '@piano/ui'
import { MusicPicker, useHandsOptions } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import {
  SIGHT_READING_BARS,
  SIGHT_READING_BEATS,
  SIGHT_READING_LEVELS,
} from '@/shared/lib/exercise'
import { keyFromParam, keyParam } from '@piano/music'
import type { SightReadingSearch } from '../model/sight-reading-search'

export function SightReadingSetup({
  search,
  onChange,
  onShow,
}: {
  search: SightReadingSearch
  onChange: (change: Partial<SightReadingSearch>) => void
  onShow: (change: Partial<SightReadingSearch>) => void
}) {
  const { t } = useTranslation(['player', 'practice'])
  const paintedHands = useHandsOptions({ painted: true })
  return (
    <>
      <div className="flex flex-wrap gap-2 *:grow">
        <Picker
          label={t('player:sightReading.level')}
          value={search.level}
          options={SIGHT_READING_LEVELS.map((level) => ({
            value: level,
            label: String(level),
            detail: t(`player:sightReading.levels.${level}`),
          }))}
          onChange={(level) => onChange({ level })}
        />
        <MusicPicker
          picks="key"
          label={t('player:key')}
          value={keyFromParam(search.key)}
          onChange={(key) => onChange({ key: keyParam(key) })}
        />
      </div>
      <Choice
        field
        label={t('practice:exercisePage.hands')}
        options={paintedHands}
        value={search.hands}
        onChange={(hands) => onChange({ hands })}
      />
      <Choice
        field
        label={t('player:sightReading.time')}
        value={search.beats}
        options={SIGHT_READING_BEATS.map((beats) => ({ value: beats, label: `${beats}/4` }))}
        onChange={(beats) => onChange({ beats })}
      />
      <Choice
        field
        label={t('player:sightReading.length')}
        value={search.bars}
        options={SIGHT_READING_BARS.map((bars) => ({
          value: bars,
          label: t('player:sightReading.bars', { count: bars }),
        }))}
        onChange={(bars) => onChange({ bars })}
      />
      <Group>
        <Row
          as="switch"
          title={t('player:sightReading.cover')}
          description={t('player:sightReading.coverHow')}
          checked={search.cover === true}
          onCheckedChange={(on) => onShow({ cover: on || undefined })}
        />
        <Row
          as="switch"
          title={t('player:sightReading.hints')}
          description={t('player:sightReading.hintsHow')}
          checked={search.hints === true}
          onCheckedChange={(on) => onShow({ hints: on || undefined })}
        />
      </Group>
    </>
  )
}
