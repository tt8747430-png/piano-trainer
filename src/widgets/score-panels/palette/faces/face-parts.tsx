import type { ReactNode } from 'react'
import { MusicSign } from '@piano/ui/music'
import type { SmuflName } from '@piano/ui/smufl'

export function FilledIcon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="currentColor">
      {children}
    </svg>
  )
}

export function Stroke({ d, width = 1.8, dash }: { d: string; width?: number; dash?: string }) {
  return (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray={dash}
    />
  )
}

export function Head({ cx, cy, soft = false }: { cx: number; cy: number; soft?: boolean }) {
  return (
    <ellipse
      cx={cx}
      cy={cy}
      rx="4"
      ry="2.8"
      opacity={soft ? 0.45 : 1}
      transform={`rotate(-20 ${cx} ${cy})`}
    />
  )
}

export function SmallSign({ sign }: { sign: SmuflName }) {
  return (
    <span className="size-5 shrink-0">
      <MusicSign sign={sign} em={22} cell={20} />
    </span>
  )
}
