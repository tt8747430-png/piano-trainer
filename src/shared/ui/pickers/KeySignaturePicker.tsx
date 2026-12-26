import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useKeyName } from '@/shared/i18n'
import {
  keySignature,
  OPEN_KEY,
  signatureKey,
  writtenKey,
  type Key,
  printedNote,
} from '@/shared/lib/music'
import { Choice } from '../Choice'
import { PickerCell, PickerGrid } from './PickerGrid'
import { usePickerLayout } from './picker-layout'
import { SignatureSigns } from './picker-pictures'

const SHARPS = [1, 2, 3, 4, 5, 6, 7] as const
const FLATS = [-1, -2, -3, -4, -5, -6, -7] as const

export function KeySignaturePicker({
  value,
  onChange,
  after,
  atonal = false,
  oneMode = false,
}: {
  value: Key
  onChange: (key: Key) => void
  after?: ReactNode
  atonal?: boolean
  oneMode?: boolean
}) {
  const { t } = useTranslation(['music', 'common'])
  const name = useKeyName()
  const pairOf = (major: Key, minor: Key) =>
    t('common:picker.keyPair', { major: name(major), minor: name(minor) })
  const count = value.open ? null : keySignature(value)
  const layout = usePickerLayout()
  const keyOf = (each: number) => signatureKey(each, value.minor)
  const natural = keyOf(0)
  const cell = (each: number) => {
    const key = keyOf(each)
    return (
      <PickerCell
        key={each}
        label={name(key)}
        pressed={each === count}
        onClick={() => onChange(key)}
      >
        <span className="flex w-full flex-col items-center gap-1 pt-1 pb-1.5" aria-hidden>
          <SignatureSigns count={each} />
          <span className="text-sm leading-none font-semibold whitespace-nowrap">
            {printedNote(key.tonic)}
            {key.minor ? 'm' : null}
          </span>
        </span>
      </PickerCell>
    )
  }
  if (layout === 'palette') {
    const bare = (each: number) => {
      const major = signatureKey(each, false)
      const minor = signatureKey(each, true)
      return (
        <PickerCell
          key={each}
          label={pairOf(major, minor)}
          pressed={each === count}
          onClick={() => onChange(value.minor ? minor : major)}
        >
          <SignatureSigns count={each} />
        </PickerCell>
      )
    }
    return (
      <div className="flex flex-col gap-1">
        <PickerGrid
          label={t('music:key.label')}
          rows={[
            { label: t('music:key.sharps'), cells: SHARPS.map(bare) },
            { label: t('music:key.flats'), cells: FLATS.map(bare) },
          ]}
        />
        {atonal ? <OpenKeyCell value={value} onChange={onChange} /> : null}
        <div className="flex flex-wrap items-center gap-2">
          {after}
          {count === 0 ? null : (
            <button
              type="button"
              onClick={() => onChange(value.minor ? signatureKey(0, true) : signatureKey(0, false))}
              className="flex min-h-11 items-center rounded-control px-1 text-base font-semibold text-link hover:underline"
            >
              {t('music:key.noSignature')}
            </button>
          )}
        </div>
      </div>
    )
  }
  return (
    <>
      {oneMode ? null : (
        <Choice
          label={t('music:key.mode')}
          value={value.minor ? 'minor' : 'major'}
          options={(['major', 'minor'] as const).map((mode) => ({
            value: mode,
            label: t(`music:key.${mode}Mode`),
          }))}
          onChange={(mode) => onChange(writtenKey({ tonic: value.tonic, minor: mode === 'minor' }))}
        />
      )}
      <div className="flex flex-col gap-2">
        <div className="overflow-hidden rounded-control border border-hairline *:w-full has-focus-visible:overflow-visible">
          <PickerCell label={name(natural)} pressed={count === 0} onClick={() => onChange(natural)}>
            <span className="flex items-center gap-3 px-2" aria-hidden>
              <span className="w-12">
                <SignatureSigns count={0} />
              </span>
              <span className="text-sm font-semibold whitespace-nowrap">{name(natural)}</span>
            </span>
          </PickerCell>
        </div>
        <PickerGrid
          label={t('music:key.label')}
          rows={[
            { label: t('music:key.sharps'), cells: SHARPS.map(cell) },
            { label: t('music:key.flats'), cells: FLATS.map(cell) },
          ]}
        />
      </div>
      {atonal ? <OpenKeyCell value={value} onChange={onChange} /> : null}
    </>
  )
}

function OpenKeyCell({ value, onChange }: { value: Key; onChange: (key: Key) => void }) {
  const { t } = useTranslation('music')
  return (
    <PickerCell
      label={t('key.open')}
      pressed={value.open === true}
      onClick={() => onChange(OPEN_KEY)}
    >
      <span className="flex items-center gap-2 px-2 py-1">
        <SignatureSigns count={0} />
        <span className="text-sm whitespace-nowrap">{t('key.open')}</span>
      </span>
    </PickerCell>
  )
}
