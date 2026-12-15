import { useRef, type ReactNode } from 'react'
import { useFitZoom } from '@/shared/lib'
import { fitStyle } from './fit-style'

export function FittedRow({ children }: { children: ReactNode }) {
  const room = useRef<HTMLDivElement>(null)
  const drawn = useRef<HTMLDivElement>(null)
  const zoom = useFitZoom(room, drawn)
  return (
    <div ref={room} className="min-w-0">
      <div ref={drawn} className="w-max" style={fitStyle(zoom)}>
        {children}
      </div>
    </div>
  )
}
