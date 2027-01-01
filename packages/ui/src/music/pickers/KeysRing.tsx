import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { keySignature, signatureKey, type Key } from '@piano/music'
import { Button } from '../../Button'
import { useKeyLabel } from '../../lib/note-spelling'
import { useKeyName } from '../../lib/use-key-name'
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
  const given = value.map(keySignature)
  const [emptied, setEmptied] = useState<string | null>(null)
  const isEmptied = emptied === given.join()
  if (emptied !== null && !isEmptied) setEmptied(null)
  const chosen: ReadonlySet<number> = new Set(isEmptied ? [] : given)
  const choose = (counts: ReadonlySet<number>) => {
    setEmptied(counts.size === 0 ? given.join() : null)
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
      {() => (
        <>
          <RingName>
            {t('picker.chosen', { count: chosen.size, total: KEY_COUNTS.length })}
          </RingName>
          <RingTools>
            <Button
              tone="link"
              onClick={() => choose(new Set(chosen.size === KEY_COUNTS.length ? [] : KEY_COUNTS))}
            >
              {t(chosen.size === KEY_COUNTS.length ? 'picker.clearAll' : 'picker.selectAll')}
            </Button>
          </RingTools>
        </>
      )}
    </PickerRing>
  )
}
