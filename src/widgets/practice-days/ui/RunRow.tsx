import { Row } from '@piano/ui'
import { Link } from '@tanstack/react-router'

export interface RunLine {
  readonly id: string
  readonly name: string
  readonly detail: string
  readonly accuracy: string
}

export function RunRow({ id, name, detail, accuracy }: RunLine) {
  return (
    <Row
      as="link"
      mark={
        <span className="grid h-11 w-13 shrink-0 place-items-center rounded-control bg-muted text-sm font-semibold tabular-nums">
          {accuracy}
        </span>
      }
      title={name}
      detail={detail}
      render={<Link to="/profile/history/$runId" params={{ runId: id }} />}
    />
  )
}
