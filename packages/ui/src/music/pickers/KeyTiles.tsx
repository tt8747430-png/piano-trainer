import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { keySignature, OPEN_KEY, signatureKey, type Key } from '@piano/music'
import { Button } from '../../Button'
import { useKeyName } from '../../lib/use-key-name'
import { MusicSign } from '../MusicSign'
import { PickerCell, PickerGrid } from './PickerGrid'

const SHARPS = [1, 2, 3, 4, 5, 6, 7] as const
const FLATS = [-1, -2, -3, -4, -5, -6, -7] as const

export function KeyTiles({
  label: given,
  value,
  onChange,
  atonal = false,
  after,
}: {
  label?: string
  value: Key
  onChange: (key: Key) => void
  atonal?: boolean
  after?: ReactNode
}) {
  const { t } = useTranslation(['music', 'common'])
  const name = useKeyName()
  const label = given ?? t('music:key.label')
  const count = value.open ? null : keySignature(value)
  const cell = (each: number) => {
    const major = signatureKey(each, false)
    const minor = signatureKey(each, true)
    return (
      <PickerCell
        key={each}
        label={t('common:picker.keyPair', { major: name(major), minor: name(minor) })}
        pressed={each === count}
        onClick={() => onChange(value.minor ? minor : major)}
      >
        <MusicSign sign={{ key: major }} />
      </PickerCell>
    )
  }
  return (
    <div className="flex flex-col gap-1">
      <PickerGrid
        label={label}
        rows={[
          { label: t('music:key.sharps'), cells: SHARPS.map(cell) },
          { label: t('music:key.flats'), cells: FLATS.map(cell) },
        ]}
      />
      {atonal ? (
        <PickerCell
          label={t('music:key.open')}
          pressed={value.open === true}
          onClick={() => onChange(OPEN_KEY)}
        >
          <span className="flex items-center gap-2 px-2 py-1">
            <MusicSign sign={{ key: OPEN_KEY }} />
            <span className="text-sm whitespace-nowrap">{t('music:key.open')}</span>
          </span>
        </PickerCell>
      ) : null}
      <div className="flex flex-wrap items-center gap-2">
        {after}
        {count === 0 ? null : (
          <Button tone="link" onClick={() => onChange(signatureKey(0, value.minor))}>
            {t('music:key.noSignature')}
          </Button>
        )}
      </div>
    </div>
  )
}
