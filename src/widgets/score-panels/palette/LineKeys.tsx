import type { Line } from '@/features/edit-score'
import { CommandKey } from './palette-keys'
import { LineIcon } from './palette-icons'

export function LineKeys({ lines }: { lines: readonly Line[] }) {
  return lines.map((line) => (
    <CommandKey key={line} command={`score/line-${line}`}>
      <span aria-hidden className="size-7">
        <LineIcon line={line} />
      </span>
    </CommandKey>
  ))
}
