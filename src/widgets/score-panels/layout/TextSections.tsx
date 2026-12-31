import { useTranslation } from 'react-i18next'
import { useListFormat } from '@piano/ui/lib'
import {
  fontFamily,
  pageTextOf,
  PART_STYLES,
  TEXT_FONT_NAMES,
  TEXT_FONTS,
  TEXT_PARTS,
  TEXT_POINTS,
  withParagraphChange,
  type TextFont,
  type TextPart,
} from '@piano/music/notation'
import { Group, NumberInput, Picker } from '@piano/ui'
import { printedChords } from './layout-choices'
import { useLayoutEdit } from './layout-edit'
import { LayoutChoices, LayoutMeasures, LayoutSection } from './LayoutSection'

export function ChordsSection() {
  const { layout } = useLayoutEdit()
  const list = useListFormat()
  return (
    <LayoutSection id="chords" value={list(printedChords(layout.chordPrint))}>
      <LayoutChoices
        of={['chordPlace', 'chordAlign', 'majorSeventh', 'minor', 'diminished', 'halfDiminished']}
      />
      <LayoutMeasures of={['chordDistance']} />
    </LayoutSection>
  )
}

export function LyricsSection() {
  const { said } = useLayoutEdit()
  return (
    <LayoutSection id="lyrics" value={said('lyricsPlace')}>
      <LayoutChoices of={['lyricsPlace']} />
      <LayoutMeasures of={['lyricsDistance', 'verseGap', 'wordGap', 'extenderThickness']} />
    </LayoutSection>
  )
}

const TEXT_GROUPS = [
  { id: 'page', parts: ['title', 'credits'] },
  { id: 'music', parts: ['words', 'chords', 'tempo', 'text'] },
] as const satisfies readonly { id: string; parts: readonly TextPart[] }[]

export function TextSection() {
  const { t } = useTranslation('editor')
  const { draft, layout, change } = useLayoutEdit()
  const text = pageTextOf([draft.styles, layout.styles])
  const [font, ...others] = new Set(TEXT_PARTS.map((part) => TEXT_FONT_NAMES[text[part].font]))
  const set = (part: TextPart, look: { readonly font?: TextFont; readonly size?: number }) =>
    change({ styles: withParagraphChange(layout.styles, PART_STYLES[part], look) })
  return (
    <LayoutSection
      id="text"
      value={others.length > 0 || font === undefined ? t('layout.mixedFonts') : font}
    >
      {TEXT_GROUPS.map(({ id, parts }) => (
        <Group key={id} level="field" tag="h4" surface="bare" title={t(`layout.textGroups.${id}`)}>
          {parts.map((part) => {
            const label = t(`layout.textParts.${part}`)
            const look = text[part]
            return (
              <div key={part} role="group" aria-label={label} className="flex flex-col gap-2">
                <span>{label}</span>
                <div className="flex items-center gap-2">
                  <Picker
                    look="bare"
                    label={t('layout.textFont', { part: label })}
                    value={look.font}
                    options={TEXT_FONTS.map((each) => ({
                      value: each,
                      label: TEXT_FONT_NAMES[each],
                    }))}
                    face={
                      <span className="font-normal" style={{ fontFamily: fontFamily(look.font) }}>
                        {TEXT_FONT_NAMES[look.font]}
                      </span>
                    }
                    onChange={(chosen) => set(part, { font: chosen })}
                    className="min-w-46 flex-1"
                  />
                  <NumberInput
                    label={label}
                    unit={t('layout.units.points')}
                    {...TEXT_POINTS[part]}
                    value={look.size}
                    onChange={(size) => set(part, { size })}
                  />
                </div>
              </div>
            )
          })}
        </Group>
      ))}
    </LayoutSection>
  )
}
