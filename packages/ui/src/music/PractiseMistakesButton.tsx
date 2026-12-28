import { useTranslation } from 'react-i18next'
import { cn, useListFormat } from '../lib'
import { AnswerNotehead, STAFF_HEIGHT, StaffLines } from './AnswerNotehead'

const DRAWN = 5
const NAMED = 4
const CELL = 20
const HEAD_YS = [28, 36, 24, 32, 40]
const SCALE = 0.75

export function PractiseMistakesButton({
  names,
  count,
  onStart,
  className,
}: {
  names: readonly string[]
  count: number
  onStart: () => void
  className?: string
}) {
  const { t } = useTranslation('quiz')
  const list = useListFormat()
  const drawn = Math.min(DRAWN, count)
  const width = drawn * CELL + 8
  const named = list(names.slice(0, NAMED)) + (names.length > NAMED ? ' …' : '')
  return (
    <button
      type="button"
      onClick={onStart}
      className={cn(
        'group/mistakes flex min-h-11 w-full items-center gap-4 rounded-card bg-destructive/8 py-1 ps-3 pe-5 text-start transition-colors duration-quick ease-out hover:bg-destructive/12',
        className,
      )}
    >
      <svg
        viewBox={`0 0 ${width} ${STAFF_HEIGHT}`}
        width={width * SCALE}
        height={STAFF_HEIGHT * SCALE}
        aria-hidden
        className="block shrink-0 text-foreground"
      >
        <StaffLines width={width} bar />
        {Array.from({ length: drawn }, (_, i) => (
          <AnswerNotehead
            key={i}
            x={CELL / 2 + 2 + i * CELL}
            y={HEAD_YS[i % HEAD_YS.length] ?? 32}
            verdict="wrong"
          />
        ))}
      </svg>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-base leading-tight font-bold text-balance">
          {t('mistakes.practise')}
        </span>
        <span className="truncate text-sm text-muted-foreground">{named}</span>
      </span>
      <span
        aria-hidden
        className="text-4xl leading-none font-semibold text-destructive tabular-nums"
      >
        {count}
      </span>
      <span className="sr-only">{t('mistakes.recent', { count })}</span>
    </button>
  )
}
