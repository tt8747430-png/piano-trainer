import { Minus, Plus, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useKeyName } from '@/shared/i18n'
import { TRANSPOSITION_RANGE, type Key } from '@/shared/lib/music'
import { Group, Row } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'

const signed = (semitones: number): string =>
  `${semitones > 0 ? '+' : semitones < 0 ? '−' : ''}${Math.abs(semitones)}`

interface TransposeProps {
  landing: Key
  by: number
  home: string
  info?: ReactNode
  onBy: (semitones: number) => void
  signature: boolean
  chordSymbols: boolean
  onSignature: (on: boolean) => void
  onChordSymbols: (on: boolean) => void
}

export function TransposeFields({
  landing,
  by,
  home,
  info,
  onBy,
  signature,
  chordSymbols,
  onSignature,
  onChordSymbols,
}: TransposeProps) {
  const { t } = useTranslation('player')
  const keyName = useKeyName()
  const landed = keyName(landing)
  return (
    <Group surface="bare" title={t('transpose.title')} info={info} className="gap-3">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="icon"
          aria-label={t('transpose.down')}
          title={t('transpose.down')}
          disabled={by <= TRANSPOSITION_RANGE.min}
          onClick={() => onBy(by - 1)}
        >
          <Minus aria-hidden />
        </Button>
        <p aria-live="polite" className="flex min-w-0 flex-1 flex-col items-center text-center">
          <span className="text-lg font-semibold">{landed}</span>
          <span className="text-sm text-muted-foreground tabular-nums">
            {by === 0 ? home : t('transpose.semitones', { count: Math.abs(by), by: signed(by) })}
          </span>
        </p>
        <Button
          variant="outline"
          size="icon"
          aria-label={t('transpose.up')}
          title={t('transpose.up')}
          disabled={by >= TRANSPOSITION_RANGE.max}
          onClick={() => onBy(by + 1)}
        >
          <Plus aria-hidden />
        </Button>
      </div>
      <Button variant="outline" disabled={by === 0} onClick={() => onBy(0)}>
        <RotateCcw data-icon="inline-start" aria-hidden />
        {t('transpose.reset')}
      </Button>
      <div className="flex flex-col rows-hairline border-t border-hairline pt-2">
        <Row
          as="switch"
          title={t('transpose.signature')}
          info={t('transpose.signatureInfo')}
          checked={signature}
          onCheckedChange={onSignature}
        />
        <Row
          as="switch"
          title={t('transpose.chordSymbols')}
          info={t('transpose.chordSymbolsInfo')}
          checked={chordSymbols}
          onCheckedChange={onChordSymbols}
        />
      </div>
    </Group>
  )
}
