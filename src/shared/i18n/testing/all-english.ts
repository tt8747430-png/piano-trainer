import { english } from '../english'
import { i18n } from '../index'

for (const [namespace, words] of Object.entries(english))
  i18n.addResourceBundle('en', namespace, words, true, true)
