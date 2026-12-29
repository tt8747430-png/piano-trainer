import type { AdminCounts } from '@/widgets/settings-screen'
import type { Overview } from './overview'

export function waitingIn(overview: Overview): AdminCounts {
  return {
    ...(overview.reports > 0 ? { reports: overview.reports } : {}),
    ...(overview.errorKinds > 0 ? { errors: overview.errorKinds } : {}),
    ...(overview.unpublished > 0 ? { drafts: overview.unpublished } : {}),
    ...(overview.textsLeft > 0 ? { texts: overview.textsLeft } : {}),
  }
}
