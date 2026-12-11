import { useAccount } from '@/shared/lib/account'
import { can, type LibraryAct, type LibraryTarget } from './permissions'

export function usePermissions(): (act: LibraryAct, target: LibraryTarget) => boolean {
  const { account } = useAccount()
  return (act, target) => can(account, act, target)
}

export const useCan = (act: LibraryAct, target: LibraryTarget): boolean =>
  usePermissions()(act, target)
