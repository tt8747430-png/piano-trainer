import { Button } from '@piano/ui'
import { useCommand, type CommandId } from '@/features/edit-score'

export function LineButton({ command }: { command: CommandId }) {
  const { label, state, reason, run } = useCommand(command)
  return (
    <Button
      tone="quiet"
      className="flex-1"
      reason={state.enabled ? undefined : reason}
      onClick={() => run('pointer')}
    >
      {label}
    </Button>
  )
}
