import type { VoicingView } from '@/pages/voicing'
import type { VoicingsView } from '@/pages/voicings'
import { readText } from '@/shared/lib'
import { isDrillWay } from '@piano/music'
import { routeSearch, type Raw } from './read-search'

const SEARCH_MOST = 80
const text = (raw: unknown): string => readText(raw, '').slice(0, SEARCH_MOST)

const VOICINGS_DEFAULTS: VoicingsView = { q: '', tag: '' }
const readVoicingsSearch = (raw: Raw): VoicingsView => ({ q: text(raw.q), tag: text(raw.tag) })
export const voicingsSearch = routeSearch(readVoicingsSearch, VOICINGS_DEFAULTS)

const VOICING_DEFAULTS: VoicingView = { way: 'fifths' }
const readVoicingSearch = (raw: Raw): VoicingView => ({
  way: isDrillWay(raw.way) ? raw.way : VOICING_DEFAULTS.way,
})
export const voicingSearch = routeSearch(readVoicingSearch, VOICING_DEFAULTS)
