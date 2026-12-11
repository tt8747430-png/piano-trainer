import { useState } from 'react'

export function useFieldText(shown: string, at: string) {
  const fresh = { at, text: shown, wrong: false }
  const [typed, setTyped] = useState(fresh)
  if (typed.at !== at) setTyped(fresh)
  const here = typed.at === at ? typed : fresh
  return {
    text: here.text,
    wrong: here.wrong,
    setText: (text: string) => setTyped({ at, text, wrong: false }),
    markWrong: () => setTyped({ ...here, wrong: true }),
  }
}
