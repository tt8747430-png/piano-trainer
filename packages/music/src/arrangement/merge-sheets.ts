import { relayMeter, type ChordSheet, type SheetSection } from './chord-sheet'
import { sheetToText, textToSheet } from './chord-sheet-text'

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)

const pick = <T>(base: T, mine: T, theirs: T): T => (same(base, mine) ? theirs : mine)

function mergeSection(base: SheetSection, mine: SheetSection, theirs: SheetSection): SheetSection {
  const bars =
    base.bars.length === mine.bars.length && mine.bars.length === theirs.bars.length
      ? mine.bars.map((bar, at) => pick(base.bars[at] ?? bar, bar, theirs.bars[at] ?? bar))
      : pick(base.bars, mine.bars, theirs.bars)
  return {
    kind: pick(base.kind, mine.kind, theirs.kind),
    repeats: pick(base.repeats, mine.repeats, theirs.repeats),
    variation: pick(base.variation, mine.variation, theirs.variation),
    marks: pick(base.marks, mine.marks, theirs.marks),
    bars,
  }
}

function mergeSheets(base: ChordSheet, mine: ChordSheet, theirs: ChordSheet): ChordSheet {
  const aligned =
    base.sections.length === mine.sections.length && mine.sections.length === theirs.sections.length
  return {
    key: pick(base.key, mine.key, theirs.key),
    meter: mine.meter,
    sections: aligned
      ? mine.sections.map((section, at) =>
          mergeSection(base.sections[at] ?? section, section, theirs.sections[at] ?? section),
        )
      : pick(base.sections, mine.sections, theirs.sections),
  }
}

export function mergeSheetTexts(base: string, mine: string, theirs: string): string {
  const [b, m, t] = [textToSheet(base), textToSheet(mine), textToSheet(theirs)]
  if (!m || !t) return theirs
  const meter = pick((b ?? m).meter, m.meter, t.meter)
  const inMeter = (sheet: ChordSheet) => (sheet.meter === meter ? sheet : relayMeter(sheet, meter))
  return sheetToText(mergeSheets(inMeter(b ?? m), inMeter(m), inMeter(t)))
}
