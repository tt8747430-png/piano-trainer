import { useFitZoom } from './lib/use-fit-zoom'
import { useRef, type CSSProperties, type ReactNode } from 'react'

const fitStyle = (zoom: number): (CSSProperties & { '--fit': number }) | undefined =>
  zoom < 1 ? { zoom, '--fit': zoom } : undefined

export function ShrinkToFit({ children }: { children: ReactNode }) {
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
