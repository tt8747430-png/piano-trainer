import { EyeOff } from 'lucide-react'
import { CommandKey } from './palette-keys'

export function HideKey() {
  return (
    <CommandKey command="score/hide">
      <EyeOff aria-hidden className="size-6" />
    </CommandKey>
  )
}
