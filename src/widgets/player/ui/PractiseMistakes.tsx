import { PractiseMistakesButton } from '@piano/ui/music'
import type { Question } from '@/features/trainer'
import { useRoundWords } from './use-round-words'

export function PractiseMistakes({
  mistakes,
  ...rest
}: {
  mistakes: readonly Question[]
  onStart: () => void
  className?: string
}) {
  const words = useRoundWords()
  if (mistakes.length === 0) return null
  const names = [...new Set(mistakes.map((question) => words.answer(question)))]
  return <PractiseMistakesButton names={names} count={mistakes.length} {...rest} />
}
