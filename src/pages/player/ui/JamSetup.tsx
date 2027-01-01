import { MusicPicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { JAM_FAMILIES, JAM_LENGTHS, type JamFamily, type JamSetup } from '@/features/jam'
import { keyParam } from '@piano/music'
import { Group, Row, Choice, Field } from '@piano/ui'
import { familiesParam, type JamSearch } from '../model/jam-search'
import { RunTempo } from './RunTempo'

export function JamFields({
  setup,
  onChange,
}: {
  setup: JamSetup
  onChange: (patch: Partial<JamSearch>) => void
}) {
  const { t } = useTranslation('player')
  const { key } = setup
  const toggle = (family: JamFamily, on: boolean) => {
    const families = on
      ? [...setup.families, family]
      : setup.families.filter((each) => each !== family)
    if (families.length > 0) onChange({ chords: familiesParam(families) })
  }
  return (
    <>
      <MusicPicker
        picks="key"
        label={t('jam.key')}
        value={key}
        onChange={(chosen) => onChange({ key: keyParam(chosen) })}
      />
      <Choice
        field
        label={t('jam.way')}
        value={setup.own ? 'own' : 'follow'}
        options={[
          { value: 'follow', label: t('jam.ways.follow') },
          { value: 'own', label: t('jam.ways.own') },
        ]}
        onChange={(way) => onChange({ way: way === 'own' ? 'own' : undefined })}
      />
      <Field label={t('jam.chords')}>
        <Group>
          {JAM_FAMILIES.map((family) => {
            const on = setup.families.includes(family)
            const last = on && setup.families.length === 1
            return (
              <Row
                key={family}
                as="switch"
                title={t(`jam.families.${family}`)}
                checked={on}
                reason={last ? t('jam.lastFamily') : undefined}
                onCheckedChange={(next) => toggle(family, next)}
              />
            )
          })}
        </Group>
      </Field>
      <Choice
        field
        label={t('jam.length')}
        value={setup.length}
        options={JAM_LENGTHS.map((length) => ({
          value: length,
          label: t('jam.chordCount', { count: length }),
        }))}
        onChange={(length) => onChange({ length })}
      />
      <RunTempo tempo={setup.tempo} onChange={(tempo) => onChange({ tempo })} />
    </>
  )
}
