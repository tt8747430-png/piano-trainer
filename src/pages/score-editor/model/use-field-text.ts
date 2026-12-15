import { useState } from 'react'

export function useFieldText(shown: string, at: string) {
  const fresh = { at, shown, text: shown, wrong: false }
  const [typed, setTyped] = useState(fresh)
  const current = typed.at === at && typed.shown === shown
  if (!current) setTyped(fresh)
  const here = current ? typed : fresh
  return {
    text: here.text,
    wrong: here.wrong,
    setText: (text: string) => setTyped({ at, shown, text, wrong: false }),
    markWrong: () => setTyped({ ...here, wrong: true }),
  }
}
