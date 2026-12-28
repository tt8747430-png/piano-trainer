import { useLocale, useNoteSpelling } from '@piano/ui/lib'
import { MusicPicker } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { localText, useQualityName, useScaleKindName } from '@/shared/i18n'
import { HANON_NUMBERS } from '@/shared/lib/exercise'
import {
  ARPEGGIO_QUALITIES,
  TONALITIES,
  type ExerciseChoice,
  type Exercise,
} from '@/entities/exercise'
import {
  chordFamily,
  printedSymbol,
  qualitySuffix,
  SCALE_FAMILIES,
  scaleKindsIn,
  spellScale,
} from '@piano/music'
import { Picker, Choice, Field } from '@piano/ui'
import type { ExerciseChange } from '../model/exercise-search'

const ARPEGGIO_GROUPS = [
  { family: 'tri', qualities: ARPEGGIO_QUALITIES.filter((q) => chordFamily(q) === 'tri') },
  { family: 'sev', qualities: ARPEGGIO_QUALITIES.filter((q) => chordFamily(q) !== 'tri') },
] as const

export function ExerciseMusicFields({
  exercise,
  choice,
  onChange,
}: {
  exercise: Exercise
  choice: ExerciseChoice
  onChange: (change: ExerciseChange) => void
}) {
  const { t } = useTranslation(['player', 'music'])
  const spell = useNoteSpelling()
  const nameScale = useScaleKindName()
  const nameQuality = useQualityName()
  const locale = useLocale()
  const { fields, numbers } = exercise
  const asksKey = fields.root === 'key'
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {asksKey ? (
          <MusicPicker
            picks="key"
            label={t('player:key')}
            value={{
              tonic: choice.root,
              minor: fields.tonality === true && choice.tonality === 'minor',
            }}
            oneMode={fields.tonality !== true}
            onChange={(key) =>
              onChange({
                root: key.tonic,
                ...(fields.tonality ? { tonality: key.minor ? 'minor' : 'major' } : {}),
              })
            }
          />
        ) : (
          <MusicPicker
            picks="note"
            label={t('player:root')}
            value={choice.root}
            onChange={(root) => onChange({ root })}
          />
        )}
        {fields.kind ? (
          <Picker
            label={t('player:exercise.scale')}
            value={choice.kind}
            groups={SCALE_FAMILIES.map((family) => ({
              label: t(`music:scaleFamily.${family}`),
              options: scaleKindsIn(family)
                .filter((kind) => fields.kind?.includes(kind))
                .map((kind) => ({ value: kind, label: nameScale(kind) })),
            })).filter((group) => group.options.length > 0)}
            onChange={(kind) => onChange({ kind })}
          />
        ) : null}
        {fields.quality ? (
          <Picker
            wide
            label={t('player:exercise.chord')}
            value={choice.quality}
            groups={ARPEGGIO_GROUPS.map(({ family, qualities }) => ({
              label: t(`music:family.${family}`),
              options: qualities.map((quality) => ({
                value: quality,
                label: printedSymbol(qualitySuffix(quality)) || t('music:major'),
                title: nameQuality(quality),
                detail: nameQuality(quality),
              })),
            }))}
            onChange={(quality) => onChange({ quality })}
          />
        ) : null}
        {fields.start ? (
          <Picker
            label={t('player:exercise.startOn')}
            value={choice.start}
            options={spellScale(choice.root, choice.kind).map((tone, i) => ({
              value: i,
              label: spell(tone.note),
              detail: tone.degree,
            }))}
            onChange={(start) => onChange({ start })}
          />
        ) : null}
        {fields.hanon ? (
          <Picker
            label={t('player:exercise.hanon.label')}
            value={choice.hanon}
            options={HANON_NUMBERS.map((number) => {
              const trains = numbers?.[number - 1]
              return {
                value: number,
                label: t('player:exercise.hanon.number', { number }),
                ...(trains ? { detail: localText(trains, locale) } : {}),
              }
            })}
            onChange={(hanon) => onChange({ hanon })}
          />
        ) : null}
      </div>
      {fields.tonality && !asksKey ? (
        <Field label={t('player:exercise.tonality')}>
          <Choice
            label={t('player:exercise.tonality')}
            value={choice.tonality}
            options={TONALITIES.map((tonality) => ({
              value: tonality,
              label: t(`player:exercise.tonalities.${tonality}`),
            }))}
            onChange={(tonality) => onChange({ tonality })}
          />
        </Field>
      ) : null}
    </>
  )
}
