import { i18n } from '../index'
import { en } from '../locales/en'

for (const [namespace, words] of Object.entries(en))
  i18n.addResourceBundle('en', namespace, words, true, true)
