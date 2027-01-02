import { expect, it } from 'vitest'
import { alignCatalogs, extractSegments } from '@/shared/lib/content-source'
import { refusedStill, translationRows } from './translation-rows'

const SOURCE = '---\nid: "scales"\ntitle: "Scales"\n---\n\nPlay slowly.\n\nRest.\n'

function rowsOf(view: {
  filter: 'all' | 'untranslated' | 'fuzzy'
  open: string | null
  refused: ReadonlyMap<string, string>
}) {
  const segments = extractSegments(SOURCE, { ru: {} })
  const catalogs = alignCatalogs('', SOURCE, { ru: {} })
  if (!segments.ok || !catalogs.ok) throw new Error('the source does not read')
  const [first, second] = segments.value
  if (!first || !second) throw new Error('the source has no lines')
  const catalog = { ...catalogs.value.ru }
  for (const { hash } of [first, second]) {
    const entry = catalog[hash]
    if (entry) catalog[hash] = { ...entry, tgt: 'Перевод', state: 'translated' }
  }
  const hashes = { first: first.hash, second: second.hash }
  const named = (key: string | null) =>
    key === 'first' || key === 'second' ? hashes[key] : (key ?? null)
  const refused = new Map([...view.refused].map(([key, text]) => [named(key) ?? key, text]))
  return {
    shown: translationRows(segments.value, catalog, {
      ...view,
      open: named(view.open),
      refused,
    }).map(({ segment }) => segment.src),
    refused: refusedStill(refused, catalog),
  }
}

it.each([
  ['only the untranslated', null, [], ['Rest.'], false],
  ['the row being typed in, translated by now', 'first', [], ['Scales', 'Rest.'], false],
  ['a row whose text was refused', null, ['second'], ['Play slowly.', 'Rest.'], true],
  ['nothing of a refused text whose line has gone', null, ['gone'], ['Rest.'], false],
] as const)('under Untranslated, shows %s', (_, open, refused, shown, stops) => {
  const rows = rowsOf({
    filter: 'untranslated',
    open,
    refused: new Map(refused.map((key) => [key, 'x'])),
  })
  expect(rows).toEqual({ shown, refused: stops })
})
