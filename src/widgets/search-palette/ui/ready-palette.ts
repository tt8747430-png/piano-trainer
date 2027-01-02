import { indexWordsReady } from '../model/use-index'
import { SearchPalette } from './SearchPalette'

export const readyPalette = () => indexWordsReady().then(() => SearchPalette)
