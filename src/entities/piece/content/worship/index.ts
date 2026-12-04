import type { Collection } from '../../model/types'
import voiCanta from './voi-canta'
import cumVaFi from './cum-va-fi'

const worship: Collection = {
  id: 'worship',
  name: { en: 'Worship songs', ru: 'Песни прославления' },
  entries: [voiCanta, cumVaFi],
}

export default worship
