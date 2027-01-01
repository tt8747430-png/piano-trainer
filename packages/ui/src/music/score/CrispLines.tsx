import { use, useEffect, useLayoutEffect, type RefObject } from 'react'
import { CanvasScale } from '../canvas-zoom'
import { fitLinesToPixels } from './fit-lines'

const ZOOM_REST_MS = 160

const waiting = new Set<HTMLElement>()

function fitWaiting() {
  const hosts = [...waiting]
  waiting.clear()
  fitLinesToPixels(hosts)
}

function fitBeforePaint(host: HTMLElement | null) {
  if (!host) return
  if (waiting.size === 0) queueMicrotask(fitWaiting)
  waiting.add(host)
}

export function CrispLines({
  host,
  drawn,
}: {
  readonly host: RefObject<HTMLElement | null>
  readonly drawn: unknown
}) {
  const zoom = use(CanvasScale)
  useLayoutEffect(() => {
    fitBeforePaint(host.current)
  }, [host, drawn])
  useEffect(() => {
    let rest = 0
    const fitAtRest = () => {
      window.clearTimeout(rest)
      rest = window.setTimeout(() => fitBeforePaint(host.current), ZOOM_REST_MS)
    }
    fitAtRest()
    window.addEventListener('resize', fitAtRest)
    return () => {
      window.clearTimeout(rest)
      window.removeEventListener('resize', fitAtRest)
    }
  }, [host, drawn, zoom])
  return null
}
