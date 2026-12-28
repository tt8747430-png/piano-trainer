import { useKeyName } from '../../lib/use-key-name'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { sameKey, type Key } from '@piano/music'
import { KeySignaturePicker } from './KeySignaturePicker'
import { Picker } from '../../Picker'

export function KeyPicker({
  value,
  onChange,
  label,
  look = 'field',
  oneMode = false,
  atonal = false,
  after,
  trigger,
  className,
}: {
  value: Key
  onChange: (key: Key) => void
  label?: string
  look?: 'field' | 'bare' | 'open'
  oneMode?: boolean
  atonal?: boolean
  after?: ReactNode
  trigger?: ReactElement
  className?: string
}) {
  const { t } = useTranslation('music')
  const name = useKeyName()
  if (look === 'open')
    return (
      <KeySignaturePicker
        value={value}
        onChange={onChange}
        oneMode={oneMode}
        atonal={atonal}
        after={after}
      />
    )
  const title = label ?? t('key.label')
  return (
    <Picker
      label={title}
      face={name(value)}
      spoken={name(value)}
      look={look}
      trigger={trigger}
      wide
      className={className}
    >
      {({ close, start }) => (
        <div className="flex flex-col gap-3" {...start}>
          <KeySignaturePicker
            value={value}
            oneMode={oneMode}
            atonal={atonal}
            after={after}
            onChange={(key) => {
              if (key.minor !== value.minor) {
                onChange(key)
                return
              }
              close()
              if (!sameKey(key, value)) onChange(key)
            }}
          />
        </div>
      )}
    </Picker>
  )
}
