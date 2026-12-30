import { Kbd, KbdGroup } from '@piano/ui/primitives/kbd'

const OR = '·'
const TO = '–'

function choicesOf(keys: readonly string[]): readonly (readonly string[])[] {
  const choices: string[][] = [[]]
  for (const key of keys) {
    if (key === OR) choices.push([])
    else choices.at(-1)?.push(key)
  }
  return choices
}

export function ShortcutKeys({ keys, drag }: { keys: readonly string[]; drag?: string }) {
  return (
    <span className="flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-1 text-right text-muted-foreground">
      {choicesOf(keys)
        .filter((choice) => choice.length > 0)
        .map((choice) => (
          <KbdGroup key={choice.join(' ')} className="shrink-0">
            {choice.map((key) =>
              key === TO ? <span key={key}>{key}</span> : <Kbd key={key}>{key}</Kbd>,
            )}
          </KbdGroup>
        ))}
      {drag}
    </span>
  )
}
