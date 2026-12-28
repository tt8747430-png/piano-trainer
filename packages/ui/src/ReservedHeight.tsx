import { useLayoutEffect, useRef, type ReactNode } from 'react'

export function ReservedHeight({
  held,
  className,
  children,
}: {
  held: boolean
  className?: string
  children: ReactNode
}) {
  const box = useRef<HTMLDivElement>(null)
  const full = useRef(0)
  useLayoutEffect(() => {
    const element = box.current
    if (!element) return
    element.style.minHeight = held ? `min(${full.current}px, 100dvh)` : ''
    if (!held) full.current = element.offsetHeight
  })
  return (
    <div ref={box} className={className}>
      {children}
    </div>
  )
}
