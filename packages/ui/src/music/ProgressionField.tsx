import { readProgression, tonicMinor } from '../../../music/src/theory/typed-progression'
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
import { TextField } from '../TextField'
import { Button } from '../primitives/button'

const written = (numerals: readonly Numeral[]): string => numerals.map(numeralText).join(' ')

export function ProgressionField({
  progression,
  musicKey,
  inMode,
  onChange,
}: {
  progression: string
  musicKey: Key
  inMode: boolean
  onChange: (progression: string, key: Key) => void
}) {
  const { t } = useTranslation('practice')
  const keyName = useKeyName()
  const [typed, setTyped] = useState<{ text: string; for: string; from: Key } | null>(null)
  const meaning = (numerals: string) => `${numerals} ${keyParam(musicKey)}`
  const typing = typed !== null && typed.for === meaning(progression)
  const text = typing ? typed.text : written(parseNumerals(progression) ?? [])
  const from = typing ? typed.from : musicKey
  const minor = tonicMinor(parseNumerals(progression) ?? [])
  const otherKey =
    inMode || minor === null || minor === musicKey.minor
      ? null
      : writtenKey({ tonic: musicKey.tonic, minor })
  return (
    <div className="flex flex-col gap-2">
      <TextField
        holds="symbols"
        label={t('progressions.field')}
        value={text}
        error={
          text.trim() !== '' && readProgression(text, from) === null
            ? t('progressions.unread')
            : undefined
        }
        onChange={(next) => {
          const read = readProgression(next, from)
          const param = read ? numeralsParam(read.numerals) : progression
          const key = read?.key ?? musicKey
          setTyped({ text: next, for: `${param} ${keyParam(key)}`, from })
          if (read && (param !== progression || keyParam(key) !== keyParam(musicKey)))
            onChange(param, key)
        }}
      />
      {otherKey ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-sm text-muted-foreground">
            {t(otherKey.minor ? 'progressions.minorLine' : 'progressions.majorLine')}
          </p>
          <Button variant="outline" onClick={() => onChange(progression, otherKey)}>
            {t('progressions.playIn', { key: keyName(otherKey) })}
          </Button>
        </div>
      ) : null}
    </div>
  )
}
