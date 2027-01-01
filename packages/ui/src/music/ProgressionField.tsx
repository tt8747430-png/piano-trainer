import { readProgression, tonicMinor, unreadInProgression } from '@piano/music'
import { useKeyName } from '../lib/use-key-name'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  keyParam,
  numeralsParam,
  numeralText,
  parseNumerals,
  writtenKey,
  type Key,
  type Numeral,
} from '@piano/music'
import { Field } from '../Field'
import { Button } from '../Button'

const written = (numerals: readonly Numeral[]): string => numerals.map(numeralText).join(' ')

export function ProgressionField({
  progression,
  musicKey,
  inMode,
  onChange,
  onUnread,
}: {
  progression: string
  musicKey: Key
  inMode: boolean
  onChange: (progression: string, key: Key) => void
  onUnread?: (unread: 'empty' | 'wrong' | undefined) => void
}) {
  const { t } = useTranslation('music')
  const keyName = useKeyName()
  const [typed, setTyped] = useState<{ text: string; for: string; from: Key } | null>(null)
  const meaning = (numerals: string) => `${numerals} ${keyParam(musicKey)}`
  const typing = typed !== null && typed.for === meaning(progression)
  const text = typing ? typed.text : written(parseNumerals(progression) ?? [])
  const from = typing ? typed.from : musicKey
  const minor = tonicMinor(parseNumerals(progression) ?? [])
  const unread = unreadInProgression(text)
  const otherKey =
    inMode || minor === null || minor === musicKey.minor
      ? null
      : writtenKey({ tonic: musicKey.tonic, minor })
  return (
    <div className="flex flex-col gap-2">
      <Field
        holds="symbols"
        label={t('progression.field')}
        value={text}
        required
        problem={
          text.trim() === '' || readProgression(text, from) !== null
            ? undefined
            : unread === undefined
              ? t('progression.unread')
              : t('progression.unreadWord', { word: unread })
        }
        onChange={(next) => {
          const read = readProgression(next, from)
          const param = read ? numeralsParam(read.numerals) : progression
          const key = read?.key ?? musicKey
          setTyped({ text: next, for: `${param} ${keyParam(key)}`, from })
          if (read && (param !== progression || keyParam(key) !== keyParam(musicKey)))
            onChange(param, key)
          onUnread?.(read ? undefined : next.trim() === '' ? 'empty' : 'wrong')
        }}
      />
      {otherKey ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-sm text-muted-foreground">
            {t(otherKey.minor ? 'progression.minorLine' : 'progression.majorLine')}
          </p>
          <Button tone="outline" onClick={() => onChange(progression, otherKey)}>
            {t('progression.playIn', { key: keyName(otherKey) })}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
