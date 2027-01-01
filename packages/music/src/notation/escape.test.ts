import { expect, it } from 'vitest'
import { escapeXml } from './escape'

it.each([
  ['My\u000bsong', 'Mysong'],
  ['a\ud800b\uffff', 'ab'],
  ['𝄞 <b>\n', '𝄞 &lt;b&gt;\n'],
])('writes %j as XML can hold it', (text, written) => {
  expect(escapeXml(text)).toBe(written)
})
