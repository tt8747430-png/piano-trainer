import { useState } from 'react'

let draft = ''

export function useFeedbackDraft() {
  const [text, setText] = useState(draft)
  const write = (next: string) => {
    draft = next
    setText(next)
  }
  return [text, write] as const
}
