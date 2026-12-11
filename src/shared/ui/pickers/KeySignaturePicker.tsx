import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  keySignature,
  OPEN_KEY,
  signatureKey,
  writtenKey,
  type Key,
  printedNote,
} from '@/shared/lib/music'
import { Segmented } from '../Segmented'
import { PickerCell, PickerGrid } from './PickerGrid'
import { usePickerLayout } from './picker-layout'
import { SignatureSigns } from './picker-pictures'

const SIGNATURES = [0, 1, 2, 3, 4, 5, 6, 7, -1, -2, -3, -4, -5, -6, -7] as const
const SHARPS = [1, 2, 3, 4, 5, 6, 7] as const
const FLATS = [-1, -2, -3, -4, -5, -6, -7] as const

export function KeySignaturePicker({
  value,
  onChange,
  after,
  atonal = false,
}: {
  value: Key
  onChange: (key: Key) => void
  after?: ReactNode
  atonal?: boolean
}) {
  const { t } = useTranslation(['editor', 'music'])
  const count = value.open ? null : keySignature(value)
  const layout = usePickerLayout()
  const cell = (each: number) => {
    const major = signatureKey(each, false)
    const minor = signatureKey(each, true)
    const label = `${t('music:key.major', { tonic: printedNote(major.tonic) })} / ${t(
      'music:key.minor',
      { tonic: printedNote(minor.tonic) },
    )}`
    return (
      <PickerCell
        key={each}
        label={label}
        pressed={each === count}
        onClick={() => onChange(value.minor ? minor : major)}
      >
        <span className="flex flex-col items-center gap-0.5 py-1" aria-hidden>
          <SignatureSigns count={each} />
          <span className="text-sm leading-none whitespace-nowrap">
            <span className={value.minor ? undefined : 'font-semibold'}>
              {printedNote(major.tonic)}
            </span>
            <span className="text-muted-foreground"> / </span>
            <span className={value.minor ? 'font-semibold' : undefined}>
              {printedNote(minor.tonic)}m
            </span>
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
          label={`${t('music:key.major', { tonic: printedNote(major.tonic) })} / ${t(
            'music:key.minor',
            { tonic: printedNote(minor.tonic) },
          )}`}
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
      <Segmented
        label={t('music:key.mode')}
        value={value.minor ? 'minor' : 'major'}
        options={(['major', 'minor'] as const).map((mode) => ({
          value: mode,
          label: t(`music:key.${mode}Mode`),
        }))}
        onChange={(mode) => onChange(writtenKey({ tonic: value.tonic, minor: mode === 'minor' }))}
      />
      <div
        role="group"
        aria-label={t('music:key.label')}
        className="grid grid-cols-3 gap-px overflow-hidden rounded-control border border-hairline bg-hairline has-focus-visible:overflow-visible min-[380px]:grid-cols-5"
      >
        {SIGNATURES.map(cell)}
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
