import { Link } from '@tanstack/react-router'
import { ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn, useKeyName } from '@piano/ui/lib'
import {
  keyParam,
  keyScale,
  keySignature,
  keySymbol,
  neighbourKeys,
  noteParam,
  printedSymbol,
  relativeKey,
  type Key,
  type ScaleKind,
} from '@piano/music'
import type { ScaleView } from '../model/scale-view'

const signatureMark = (key: Key) => {
  const count = keySignature(key)
  return count === 0 ? '' : `${Math.abs(count)}${count > 0 ? '♯' : '♭'}`
}

export function KeyFifths({
  value,
  kind,
  onChange,
}: {
  value: Key
  kind: ScaleKind
  onChange: (change: Pick<ScaleView, 'root' | 'kind'>) => void
}) {
  const { t } = useTranslation('practice')
  const keyName = useKeyName()
  const major = value.minor ? relativeKey(value) : value
  const [below, above] = neighbourKeys(major)
  const cell = (key: Key, size: 'major' | 'minor') => {
    const own = key.minor === value.minor && keySymbol(key) === keySymbol(value)
    return (
      <button
        type="button"
        onClick={() =>
          onChange({
            root: noteParam(key.tonic),
            kind: key.minor && value.minor ? kind : keyScale(key),
          })
        }
        aria-pressed={own}
        className={cn(
          'relative grid place-items-center text-foreground reacts focus-visible:-outline-offset-3',
          size === 'major'
            ? 'h-15 border-b border-border text-2xl font-semibold'
            : 'h-12 text-lg font-semibold',
          own && 'chosen-look',
        )}
      >
        <span aria-hidden>{printedSymbol(keySymbol(key))}</span>
        {size === 'major' && signatureMark(key) ? (
          <span
            aria-hidden
            className="absolute top-1.5 right-2 text-xs leading-tight font-medium text-muted-foreground"
          >
            {signatureMark(key)}
          </span>
        ) : null}
        <span className="sr-only">{keyName(key)}</span>
      </button>
    )
  }
  return (
    <section className="flex flex-col gap-2">
      <Link
        to="/practice/circle-of-fifths"
        search={{ key: keyParam(value) }}
        className="-mt-4 -mb-2 flex min-h-11 items-end gap-0.5 self-start pb-2 text-sm font-semibold text-foreground"
      >
        {t('scales.onCircleOfFifths')}
        <ChevronRight aria-hidden className="size-4" />
      </Link>
      <div className="card grid grid-cols-3 overflow-hidden">
        {[below, major, above].map((each) => (
          <div
            key={keySymbol(each)}
            className="flex flex-col border-s border-border first:border-s-0"
          >
            {cell(each, 'major')}
            {cell(relativeKey(each), 'minor')}
          </div>
        ))}
      </div>
    </section>
  )
}
