import { dataHook } from '@piano/ui/lib'
import type { SetupPage } from './setup-context'

export const SETUP_PAGE_HOOK = dataHook<SetupPage>('setup-page')
export const CHOSEN_HOOK = dataHook('chosen')
