import { ArrowDown, ArrowUp, LocateFixed } from 'lucide-react'
import { CommandKey } from './palette-keys'

export function MoveMarkKeys() {
  return (
    <>
      <CommandKey command="score/nudge-up">
        <ArrowUp aria-hidden className="size-6" />
      </CommandKey>
      <CommandKey command="score/nudge-down">
        <ArrowDown aria-hidden className="size-6" />
      </CommandKey>
      <CommandKey command="score/reset-position">
        <LocateFixed aria-hidden className="size-6" />
      </CommandKey>
    </>
  )
}
