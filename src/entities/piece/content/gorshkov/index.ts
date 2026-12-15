import type { Collection } from '../../model/types'
import metel from './metel'
import olen from './olen'
import romashki from './romashki'
import wafriend from './wafriend'

const gorshkov: Collection = {
  id: 'gorshkov',
  name: { en: 'Gorshkov’s songs', ru: 'Песни курса Горшкова' },
  entries: [romashki, olen, wafriend, metel],
}

export default gorshkov
