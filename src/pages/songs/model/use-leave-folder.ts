import { useNavigate } from '@tanstack/react-router'
import { pathTo, useForgetScreens } from '@/shared/lib'

export function useLeaveFolder() {
  const navigate = useNavigate()
  const forget = useForgetScreens()
  return (folderId: string, above: { readonly id: string } | undefined) => {
    forget(pathTo('/songs/folders/$folderId', { folderId }))
    return above
      ? navigate({ to: '/songs/folders/$folderId', params: { folderId: above.id }, replace: true })
      : navigate({ to: '/songs', replace: true })
  }
}
