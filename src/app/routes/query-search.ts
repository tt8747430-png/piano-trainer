import { readText, type QueryView } from '@/shared/lib'
import { routeSearch, type Raw } from './read-search'

const NO_QUERY: QueryView = { q: '' }
const readQuery = (raw: Raw): QueryView => ({ q: readText(raw.q, NO_QUERY.q) })
export const querySearch = routeSearch(readQuery, NO_QUERY)
