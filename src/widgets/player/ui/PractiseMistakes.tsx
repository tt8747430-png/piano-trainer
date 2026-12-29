import { Group, Row } from '@piano/ui'
import { useListFormat } from '@piano/ui/lib'
import { AnswerNotehead, STAFF_HEIGHT, StaffLines } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import type { Question } from '@/features/trainer'
import { useRoundWords } from './use-round-words'

const DRAWN = 5
const NAMED = 4
const CELL = 20
const HEAD_YS = [28, 36, 24, 32, 40]
const SCALE = 0.75

function WrongNotes({ count }: { count: number }) {
  const drawn = Math.min(DRAWN, count)
  const width = drawn * CELL + 8
  return (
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
  )
}

export function PractiseMistakes({
  mistakes,
  onStart,
}: {
  mistakes: readonly Question[]
  onStart: () => void
}) {
  const { t } = useTranslation('quiz')
  const words = useRoundWords()
  const list = useListFormat()
  if (mistakes.length === 0) return null
  const names = [...new Set(mistakes.map((question) => words.answer(question)))]
  const count = mistakes.length
  return (
    <Group>
      <Row
        opens
        size="place"
        lead={<WrongNotes count={count} />}
        title={t('mistakes.practise')}
        detail={list(names.slice(0, NAMED)) + (names.length > NAMED ? ' …' : '')}
        trailing={
          <>
            <span
              aria-hidden
              className="text-3xl leading-none font-semibold text-destructive-text tabular-nums"
            >
              {count}
            </span>
            <span className="sr-only">{t('mistakes.recent', { count })}</span>
          </>
        }
        onClick={onStart}
      />
    </Group>
  )
}
