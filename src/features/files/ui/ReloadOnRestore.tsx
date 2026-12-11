import { useEffect } from 'react'
import { onRestoreElsewhere } from '../model/restore-channel'

const reloadApp = () => window.location.reload()

export function ReloadOnRestore({ reload = reloadApp }: { reload?: () => void }) {
  useEffect(() => onRestoreElsewhere(reload), [reload])
  return null
}
