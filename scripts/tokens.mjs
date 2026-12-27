import { readFileSync, writeFileSync } from 'node:fs'
import { format, resolveConfig } from 'prettier'
import { tokensCss } from '../packages/tokens/tokens-css.ts'

const json = new URL('../packages/tokens/tokens.json', import.meta.url)
const css = new URL('../packages/tokens/tokens.css', import.meta.url)
const options = { ...(await resolveConfig(css.pathname)), parser: 'css' }
const text = await format(tokensCss(JSON.parse(readFileSync(json, 'utf8'))), options)

if (process.argv.includes('--check')) {
  if (readFileSync(css, 'utf8') !== text) {
    console.log('packages/tokens/tokens.css is not what tokens.json makes: run npm run tokens')
    process.exit(1)
  }
} else writeFileSync(css, text)
