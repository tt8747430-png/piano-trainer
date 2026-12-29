import { SmuflPath } from './smufl/SmuflSign'
import { VERDICT_INK, type VerdictMark } from './verdict-shape'

export type AnswerVerdict = Extract<VerdictMark, 'right' | 'wrong' | 'missed'>

const STAFF_TOP = 16
const STAFF_GAP = 8
export const STAFF_HEIGHT = 82

export function StaffLines({
  width,
  bar = false,
  clef = false,
}: {
  width: number
  bar?: boolean
  clef?: boolean
}) {
  return (
    <>
      {[0, 1, 2, 3, 4].map((line) => (
        <path
          key={line}
          d={`M0 ${STAFF_TOP + line * STAFF_GAP}H${width}`}
          stroke="currentColor"
          strokeWidth={0.8}
          opacity={0.5}
        />
      ))}
      {clef ? (
        <SmuflPath name="gClef" x={4} y={STAFF_TOP + 3 * STAFF_GAP} space={STAFF_GAP} />
      ) : null}
      {bar ? (
        <path
          d={`M${width - 0.6} ${STAFF_TOP}V${STAFF_TOP + 4 * STAFF_GAP}`}
          stroke="currentColor"
          strokeWidth={1}
          opacity={0.7}
        />
      ) : null}
    </>
  )
}

export function AnswerNotehead({
  x,
  y,
  verdict,
}: {
  x: number
  y: number
  verdict: AnswerVerdict
}) {
  return (
    <g color={VERDICT_INK[verdict]}>
      {verdict === 'wrong' ? (
        <path
          d={`M${x - 4.5} ${y - 4.5}L${x + 4.5} ${y + 4.5}M${x - 4.5} ${y + 4.5}L${x + 4.5} ${y - 4.5}`}
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      ) : (
        <ellipse
          cx={x}
          cy={y}
          rx={5.4}
          ry={3.9}
          transform={`rotate(-24 ${x} ${y})`}
          fill={verdict === 'right' ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth={1.7}
        />
      )}
    </g>
  )
}
