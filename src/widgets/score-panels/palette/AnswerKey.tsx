import { KeyRound } from 'lucide-react'
import { CommandKey } from './palette-keys'

export function AnswerKey() {
  return (
    <CommandKey command="score/answer">
      <KeyRound aria-hidden className="size-6" />
    </CommandKey>
  )
}
