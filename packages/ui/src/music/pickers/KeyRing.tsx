import { useTranslation } from 'react-i18next'
import { keySignature, signatureKey, writtenKey, type Key } from '@piano/music'
import { Choice } from '../../Choice'
import { useKeyLabel } from '../../lib/note-spelling'
import { useKeyName } from '../../lib/use-key-name'
import { placesApart } from '../key-sectors'
import { KeyStaff } from '../short-staff'
import { PickerRing, RingName, RingTools } from './PickerRing'
import { signaturesRound, type NoteSpellings } from './ring-places'

const countMark = (count: number) =>
  count === 0 ? null : `${Math.abs(count)}${count > 0 ? '♯' : '♭'}`

export function KeyRing({
  label,
  value,
  onChange,
  oneMode,
  spellings,
  fills,
}: {
  label: string
  value: Key
  onChange: (key: Key) => void
  oneMode: boolean
  spellings: NoteSpellings
  fills: boolean
}) {
  const { t } = useTranslation('music')
  const name = useKeyName()
  const keyLabel = useKeyLabel()
  const { minor } = value
  const chosen = value.open ? null : keySignature(value)
  const near = (count: number) => chosen !== null && placesApart(count, chosen) === 1
  const isChosen = (count: number) =>
    chosen !== null && (spellings === 'both' ? count === chosen : placesApart(count, chosen) === 0)
  return (
    <PickerRing
      label={label}
      fills={fills}
      sectors={signaturesRound(spellings, minor).map(({ count, from, to }) => ({
        id: count,
        name: name(signatureKey(count, minor)),
        face: keyLabel(signatureKey(count, minor)),
        note: countMark(count),
        look: near(count) ? 'near' : 'plain',
        from,
        to,
      }))}
      chosen={isChosen}
      onChoose={(count) => onChange(signatureKey(count, minor))}
    >
      {(looked) => (
        <>
          <RingName>{looked === null ? name(value) : name(signatureKey(looked, minor))}</RingName>
          {oneMode ? null : (
            <RingTools>
              <Choice
                size="dense"
                label={t('key.mode')}
                value={minor ? 'minor' : 'major'}
                options={(['major', 'minor'] as const).map((mode) => ({
                  value: mode,
                  label: t(`key.${mode}Mode`),
                }))}
                onChange={(mode) =>
                  onChange(writtenKey({ tonic: value.tonic, minor: mode === 'minor' }))
                }
                className="w-full"
              />
            </RingTools>
          )}
          <KeyStaff count={looked ?? chosen ?? 0} />
        </>
      )}
    </PickerRing>
  )
}
