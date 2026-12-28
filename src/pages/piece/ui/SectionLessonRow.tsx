import { Link } from '@tanstack/react-router'
import type { PieceId } from '@/entities/piece'
import { selectLessonDone, useProgress } from '@/entities/progress'
import { loopParam } from '@/features/playback'
import { OPEN_PLAINLY } from '@/shared/lib'
import { Row } from '@piano/ui'
import type { ChangeLesson, PatternLesson, SequenceLesson } from '../model/section-lessons'
import { LessonStatus } from './LessonStatus'

const OPENS = {
  sequence: { mode: 'listen', click: true },
  change: { mode: 'wait' },
  pattern: { mode: 'listen', keys: true },
} as const

export function SectionLessonRow({
  pieceId,
  lesson,
  title,
}: {
  pieceId: PieceId
  lesson: SequenceLesson | ChangeLesson | PatternLesson
  title: string
}) {
  const done = useProgress(selectLessonDone(lesson.key))
  return (
    <Row
      as="link"
      title={title}
      trailing={<LessonStatus done={done} />}
      render={
        <Link
          to="/play/$pieceId"
          params={{ pieceId }}
          search={{ loop: loopParam(lesson.bars), ...OPENS[lesson.kind] }}
          state={OPEN_PLAINLY}
        />
      }
    />
  )
}
