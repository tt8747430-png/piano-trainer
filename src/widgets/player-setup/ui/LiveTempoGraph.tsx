import { useTranslation } from 'react-i18next'
import type { LiveGraph } from '@/features/live-tempo'

const LEFT = 32
const RIGHT = 300
const TOP = 8
const BOTTOM = 72
const BAR_LABELS = 3

export function LiveTempoGraph({ graph }: { graph: LiveGraph }) {
  const { t } = useTranslation('player')
  const x = (at: number) => LEFT + at * (RIGHT - LEFT)
  const y = (bpm: number) =>
    BOTTOM - ((bpm - graph.low) / (graph.high - graph.low)) * (BOTTOM - TOP)
  const labelled = new Set(
    graph.bars.length <= BAR_LABELS
      ? graph.bars.map((bar) => bar.bar)
      : [graph.first, graph.bars[Math.floor((graph.bars.length - 1) / 2)]?.bar, graph.last],
  )
  return (
    <div className="border-t border-border px-4 pt-3 pb-2">
      <svg
        role="img"
        aria-label={t('audio.live.graph', {
          first: graph.first,
          last: graph.last,
          tempo: graph.tempo,
        })}
        viewBox="0 0 300 92"
        className="block h-auto w-full overflow-visible"
      >
        {graph.bars.map((bar) => (
          <line
            key={bar.bar}
            x1={x(bar.at)}
            x2={x(bar.at)}
            y1={TOP}
            y2={BOTTOM}
            className="stroke-border"
            strokeWidth="1"
          />
        ))}
        <line
          x1={LEFT}
          x2={RIGHT}
          y1={y(graph.tempo)}
          y2={y(graph.tempo)}
          className="stroke-muted-foreground"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
        <polyline
          points={graph.points.map((point) => `${x(point.at)},${y(point.bpm)}`).join(' ')}
          fill="none"
          className="stroke-foreground"
          strokeWidth="1.75"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {[graph.high, graph.tempo, graph.low].map((bpm) => (
          <text
            key={bpm}
            x="0"
            y={y(bpm) + 4}
            fontSize="12"
            className="fill-muted-foreground tabular-nums"
          >
            {bpm}
          </text>
        ))}
        {graph.bars
          .filter((bar) => labelled.has(bar.bar))
          .map((bar) => (
            <text
              key={bar.bar}
              x={x(bar.at)}
              y="88"
              fontSize="12"
              className="fill-muted-foreground tabular-nums"
            >
              {bar.bar}
            </text>
          ))}
      </svg>
    </div>
  )
}
