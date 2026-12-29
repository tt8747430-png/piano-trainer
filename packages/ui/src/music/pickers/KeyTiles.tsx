import { useTranslation } from 'react-i18next'
import { keySignature, OPEN_KEY, signatureKey, type Key } from '@piano/music'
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
}: {
  label?: string
  value: Key
  onChange: (key: Key) => void
  atonal?: boolean
}) {
  const { t } = useTranslation(['music', 'common'])
  const name = useKeyName()
  const label = given ?? t('music:key.label')
  const count = value.open ? null : keySignature(value)
  const pairOf = (each: number) => {
    const major = signatureKey(each, false)
    const minor = signatureKey(each, true)
    return {
      major,
      chosen: value.minor ? minor : major,
      name: t('common:picker.keyPair', { major: name(major), minor: name(minor) }),
    }
  }
  const cell = (each: number) => {
    const pair = pairOf(each)
    return (
      <PickerCell
        key={each}
        label={pair.name}
        pressed={each === count}
        onClick={() => onChange(pair.chosen)}
      >
        <MusicSign sign={{ key: pair.major }} />
      </PickerCell>
    )
  }
  const plain = pairOf(0)
  const unsigned = [
    { name: plain.name, key: plain.chosen, pressed: count === 0 },
    ...(atonal ? [{ name: t('music:key.open'), key: OPEN_KEY, pressed: value.open === true }] : []),
  ]
  return (
    <PickerGrid
      label={label}
      rows={[
        { id: 'key/sharps', label: t('music:key.sharps'), cells: SHARPS.map(cell) },
        { id: 'key/flats', label: t('music:key.flats'), cells: FLATS.map(cell) },
        {
          id: 'key/none',
          label: t('music:key.noSignature'),
          cells: unsigned.map(({ name: named, key, pressed }) => (
            <PickerCell
              key={named}
              wide
              label={named}
              pressed={pressed}
              onClick={() => onChange(key)}
            >
              <span className="text-sm text-balance">{named}</span>
            </PickerCell>
          )),
        },
      ]}
    />
  )
}
