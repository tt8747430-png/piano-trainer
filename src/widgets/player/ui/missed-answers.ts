export interface MissedAnswer<Question> {
  readonly question: Question
  readonly answer: string
  readonly times: number
}

export function missedAnswers<Question>(
  missed: readonly Question[],
  answerOf: (question: Question) => string,
): MissedAnswer<Question>[] {
  const byAnswer = new Map<string, MissedAnswer<Question>>()
  for (const question of missed) {
    const answer = answerOf(question)
    const before = byAnswer.get(answer)
    byAnswer.set(answer, {
      question: before?.question ?? question,
      answer,
      times: (before?.times ?? 0) + 1,
    })
  }
  return [...byAnswer.values()].sort((a, b) => b.times - a.times)
}
