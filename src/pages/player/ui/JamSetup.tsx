import { KeyPicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { JAM_FAMILIES, JAM_LENGTHS, type JamFamily, type JamSetup } from '@/features/jam'
import { keyParam } from '@piano/music'
import { TEMPO_RANGE } from '@/shared/lib/schedule'
import { Group, Row, Choice, Stepper, LabelledControl } from '@piano/ui'
import { familiesParam, type JamSearch } from '../model/jam-search'

const TEMPO_STEP = 4

export function JamFields({
  setup,
  onChange,
}: {
  setup: JamSetup
  onChange: (patch: Partial<JamSearch>) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const { key } = setup
  const toggle = (family: JamFamily, on: boolean) => {
    const families = on
      ? [...setup.families, family]
      : setup.families.filter((each) => each !== family)
    if (families.length > 0) onChange({ chords: familiesParam(families) })
  }
  return (
    <>
      <KeyPicker
        label={t('player:jam.key')}
        value={key}
        onChange={(chosen) => onChange({ key: keyParam(chosen) })}
        className="self-start"
      />
      <LabelledControl label={t('player:jam.way')}>
        <Choice
          label={t('player:jam.way')}
          value={setup.own ? 'own' : 'follow'}
          options={[
            { value: 'follow', label: t('player:jam.ways.follow') },
            { value: 'own', label: t('player:jam.ways.own') },
          ]}
          onChange={(way) => onChange({ way: way === 'own' ? 'own' : undefined })}
        />
      </LabelledControl>
      <LabelledControl label={t('player:jam.chords')}>
        <Group surface="fill">
          {JAM_FAMILIES.map((family) => {
            const on = setup.families.includes(family)
            const last = on && setup.families.length === 1
            return (
              <Row
                key={family}
                as="switch"
                title={t(`player:jam.families.${family}`)}
                checked={on}
                disabled={last}
                reason={last ? t('player:jam.lastFamily') : undefined}
                onCheckedChange={(next) => toggle(family, next)}
              />
            )
          })}
        </Group>
      </LabelledControl>
      <LabelledControl label={t('player:jam.length')}>
        <Choice
          label={t('player:jam.length')}
          value={setup.length}
          options={JAM_LENGTHS.map((length) => ({
            value: length,
            label: t('player:jam.chordCount', { count: length }),
          }))}
          onChange={(length) => onChange({ length })}
        />
      </LabelledControl>
      <Group surface="fill">
        <Row
          as="static"
          title={t('player:run.tempo')}
          control={
            <Stepper
              label={t('player:run.tempo')}
              value={setup.tempo}
              min={TEMPO_RANGE.min}
              max={TEMPO_RANGE.max}
              step={TEMPO_STEP}
              typed
              format={(tempo) => t('music:bpm', { tempo })}
              onChange={(tempo) => onChange({ tempo })}
              decrease={t('player:run.slower')}
              increase={t('player:run.faster')}
            />
          }
        />
      </Group>
    </>
  )
}
