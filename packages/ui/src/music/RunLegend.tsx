const MARKS = {
  right: { sign: '✓', ink: 'text-tint-green-text' },
  unsure: { sign: '●', ink: 'text-tint-yellow-text' },
  wrong: { sign: '●', ink: 'text-destructive' },
  missed: { sign: '●', ink: 'text-muted-foreground' },
} as const

export interface RunLegendEntry {
  readonly mark: keyof typeof MARKS
  readonly word: string
}

export function RunLegend({ entries }: { entries: readonly RunLegendEntry[] }) {
  return (
    <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm leading-natural text-muted-foreground">
      {entries.map(({ mark, word }) => (
        <span key={word}>
          <b className={MARKS[mark].ink}>{MARKS[mark].sign}</b> {word}
        </span>
      ))}
    </p>
  )
}
