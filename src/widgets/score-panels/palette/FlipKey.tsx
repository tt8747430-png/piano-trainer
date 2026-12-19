import { FlipHorizontal2 } from 'lucide-react'
import { CommandKey } from './palette-keys'

export function FlipKey() {
  return (
    <CommandKey command="score/flip">
      <FlipHorizontal2 aria-hidden className="size-6" />
    </CommandKey>
  )
}
