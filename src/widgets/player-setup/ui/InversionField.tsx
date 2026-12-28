import { Choice, LabelledControl } from '@piano/ui'
import { KeyDiagram, useInversionOptions } from '@piano/ui/music'
import { fitInversion, isInversion, midi, type KeyRange, type Midi } from '@piano/music'
import { useTranslation } from 'react-i18next'
import { followsInversion, usePatternsRepository } from '@/entities/pattern'
import { useSetup } from './setup-context'

const NOTES = 4
const REACH: KeyRange = { from: midi(60), to: midi(76) }
const C_POSITIONS: readonly {
  readonly name: 'root' | 'first' | 'second'
  readonly keys: readonly Midi[]
  readonly notes: string
}[] = [
  { name: 'root', keys: [60, 64, 67].map(midi), notes: 'C E G' },
  { name: 'first', keys: [64, 67, 72].map(midi), notes: 'E G C' },
  { name: 'second', keys: [67, 72, 76].map(midi), notes: 'G C E' },
]

function PositionsAbout() {
  const { t } = useTranslation('music')
  return (
    <div className="flex flex-col gap-3">
      <p>{t('position.startAbout')}</p>
      <ul className="grid grid-cols-3 gap-2">
        {C_POSITIONS.map(({ name, keys, notes }) => (
          <li key={name} className="flex flex-col items-center gap-1 text-center text-xs">
            <KeyDiagram
              keys={keys}
              range={REACH}
              label={t('positionKeys', { position: t(`inversionName.${name}`), notes })}
            />
            <span className="font-semibold">{t(`inversionName.${name}`)}</span>
            <span className="text-muted-foreground">{notes}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function InversionField() {
  const { t } = useTranslation(['player', 'music'])
  const { figures, fit, onFigures } = useSetup()
  const follows = followsInversion(usePatternsRepository(), figures, fit.chart)
  const inversions = useInversionOptions(NOTES)
  return (
    <>
      <LabelledControl
        label={t('music:position.first')}
        info={follows ? <PositionsAbout /> : t('player:inversion.own')}
      >
        <Choice
          options={inversions}
          label={t('music:position.first')}
          disabled={!follows}
          value={fitInversion(figures.inversion ?? 0, NOTES)}
          onChange={(inversion) => {
            if (isInversion(inversion))
              onFigures({ inversion: inversion === 0 ? undefined : inversion })
          }}
        />
      </LabelledControl>
      <LabelledControl
        label={t('music:position.voicing.label')}
        info={t('music:position.voicing.info')}
      >
        <Choice
          label={t('music:position.voicing.label')}
          value={figures.nearest ? 'led' : 'block'}
          disabled={!follows}
          options={(['led', 'block'] as const).map((voicing) => ({
            value: voicing,
            label: t(`music:position.voicing.${voicing}`),
          }))}
          onChange={(voicing) => onFigures({ nearest: voicing === 'led' ? undefined : false })}
        />
      </LabelledControl>
    </>
  )
}
