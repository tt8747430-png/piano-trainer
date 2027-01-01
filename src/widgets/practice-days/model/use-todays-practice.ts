import { useMemo } from 'react'
import { selectAllAnswers, selectExercised, selectHistory, useProgress } from '@/entities/progress'
import { todaysPractice } from './todays-practice'
import { useToday } from './use-today'

export function useTodaysPractice() {
  const today = useToday()
  const answers = useProgress(selectAllAnswers)
  const history = useProgress(selectHistory)
  const exercised = useProgress(selectExercised)
  return useMemo(
    () => todaysPractice({ answers, history, exercised }, today),
    [answers, history, exercised, today],
  )
}
