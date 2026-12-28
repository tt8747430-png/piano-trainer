import { FileUp } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import { useTranslation } from 'react-i18next'

const holdsFiles = (event: DragEvent) => event.dataTransfer.types.includes('Files')

export function useSongDrop(onFiles: (files: readonly File[]) => void) {
  const { t } = useTranslation('songs')
  const depth = useRef(0)
  const [over, setOver] = useState(false)
  const dropProps = {
    onDragEnter: (event: DragEvent) => {
      if (!holdsFiles(event)) return
      event.preventDefault()
      depth.current += 1
      setOver(true)
    },
    onDragOver: (event: DragEvent) => {
      if (!holdsFiles(event)) return
      event.preventDefault()
      event.dataTransfer.dropEffect = 'copy'
    },
    onDragLeave: (event: DragEvent) => {
      if (!holdsFiles(event)) return
      depth.current = Math.max(0, depth.current - 1)
      if (depth.current === 0) setOver(false)
    },
    onDrop: (event: DragEvent) => {
      if (!holdsFiles(event)) return
      event.preventDefault()
      depth.current = 0
      setOver(false)
      onFiles([...event.dataTransfer.files])
    },
  }
  const panel = over ? (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-4 z-layer flex flex-col items-center justify-center gap-3 rounded-window border-2 border-dashed border-primary bg-background/90 p-6 text-center"
    >
      <FileUp className="size-10 text-primary" />
      <p className="max-w-sm text-lg font-semibold text-pretty">{t('import.drop')}</p>
    </div>
  ) : null
  return { dropProps, panel }
}
