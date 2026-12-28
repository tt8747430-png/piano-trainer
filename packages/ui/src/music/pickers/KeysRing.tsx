import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keySignature, signatureKey, type Key } from '@piano/music'
import { Button } from '../../Button'
import { cn } from '../../lib/cn'
import { useKeyLabel } from '../../lib/note-spelling'
import { useKeyName } from '../../lib/use-key-name'
import { KeyStaff } from '../short-staff'
import { PickerRing, RingName, RingTools } from './PickerRing'
import { KEY_COUNTS, signaturesRound } from './ring-places'

export function KeysRing({
  label,
  value,
  onChange,
  fills,
}: {
  label: string
  value: readonly Key[]
  onChange: (keys: Key[]) => void
  fills: boolean
}) {
  const { t } = useTranslation('common')
  const name = useKeyName()
  const keyLabel = useKeyLabel()
  const [none, setNone] = useState(false)
  const chosen: ReadonlySet<number> = new Set(none ? [] : value.map(keySignature))
  const choose = (counts: ReadonlySet<number>) => {
    setNone(counts.size === 0)
    if (counts.size > 0)
      onChange(
        KEY_COUNTS.filter((each) => counts.has(each)).map((each) => signatureKey(each, false)),
      )
  }
  const pairOf = (count: number) =>
    t('picker.keyPair', {
      major: name(signatureKey(count, false)),
      minor: name(signatureKey(count, true)),
    })
  return (
    <PickerRing
      label={label}
      fills={fills}
      sectors={signaturesRound('both', false).map(({ count, from, to }) => ({
        id: count,
        name: pairOf(count),
        face: keyLabel(signatureKey(count, false)),
        note: keyLabel(signatureKey(count, true)),
        from,
        to,
      }))}
      chosen={(count) => chosen.has(count)}
      onChoose={(count) =>
        choose(
          new Set(
            chosen.has(count) ? [...chosen].filter((each) => each !== count) : [...chosen, count],
          ),
        )
      }
    >
      {(looked) => (
        <>
          <RingName>
            {looked === null
              ? t('picker.chosen', { count: chosen.size, total: KEY_COUNTS.length })
              : keyLabel(signatureKey(looked, false))}
          </RingName>
          <RingTools>
            <Button
              tone="link"
              onClick={() => choose(new Set(chosen.size === KEY_COUNTS.length ? [] : KEY_COUNTS))}
            >
              {t(chosen.size === KEY_COUNTS.length ? 'picker.clearAll' : 'picker.selectAll')}
            </Button>
          </RingTools>
          <div className={cn(looked === null && 'invisible')}>
            <KeyStaff count={looked ?? 0} />
          </div>
        </>
      )}
    </PickerRing>
  )
}
