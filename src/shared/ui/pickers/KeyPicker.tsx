import type { ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { useKeyName } from '@/shared/i18n'
import { sameKey, type Key } from '@/shared/lib/music'
import { KeySignaturePicker } from './KeySignaturePicker'
import { Picker } from '../Picker'

export function KeyPicker({
  value,
  onChange,
  label,
  bare,
  trigger,
  className,
  oneMode = false,
}: {
  value: Key
  onChange: (key: Key) => void
  label?: string
  bare?: boolean
  trigger?: ReactElement
  className?: string
  oneMode?: boolean
}) {
  const { t } = useTranslation('music')
  const name = useKeyName()
  const title = label ?? t('key.label')
  return (
    <Picker
      label={title}
      face={name(value)}
      spoken={name(value)}
      look={bare ? 'bare' : 'field'}
      trigger={trigger}
      wide
      className={className}
    >
      {({ close, start }) => (
        <div className="flex flex-col gap-3" {...start}>
          <KeySignaturePicker
            value={value}
            oneMode={oneMode}
            onChange={(key) => {
              if (key.minor !== value.minor && sameKey({ ...key, minor: value.minor }, value)) {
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
