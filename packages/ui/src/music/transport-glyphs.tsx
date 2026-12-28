export function GoToStartGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <rect x="5" y="5" width="2.5" height="14" rx="1" />
      <path d="M19 6.3v11.4a1 1 0 0 1-1.5.86L9.4 13.3a1.5 1.5 0 0 1 0-2.6l8.1-5.26A1 1 0 0 1 19 6.3z" />
    </svg>
  )
}

const TRANSPORT_SIGNS = {
  play: 'M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z',
  pause: 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z',
  stop: 'M7 5h10v14H7z',
} as const

export function PlayGlyph({
  playing,
  resumes = false,
  className,
}: {
  playing: boolean
  resumes?: boolean
  className?: string
}) {
  const sign = playing ? (resumes ? 'pause' : 'stop') : 'play'
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d={TRANSPORT_SIGNS[sign]} />
    </svg>
  )
}
