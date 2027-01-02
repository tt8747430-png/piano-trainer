import { Plus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { singingVoices, sungName } from '@/entities/piece'
import { useEditorActions } from '@/features/edit-score'
import { useListFormat } from '@piano/ui/lib'
import type { NoteVoice } from '@piano/music'
import {
  fontFamily,
  isOwnStyle,
  LYRICS_PLACES,
  pageTextOf,
  paragraphLook,
  PART_STYLES,
  STYLE_NAME_MAX,
  STYLE_POINTS,
  TEXT_FONT_NAMES,
  TEXT_FONTS,
  TEXT_PARTS,
  TEXT_POINTS,
  withNewStyle,
  withoutStyle,
  withParagraphChange,
  type ParagraphStyle,
  type PointRange,
  type StaffId,
  type TextFont,
  type TextLook,
  type TextPart,
  type TextStyles,
} from '@piano/music/notation'
import { CAPO_FRETS } from '@piano/music/arrangement'
import { Button, Choice, Group, NumberInput, Picker, Row, KeptField } from '@piano/ui'
import { freeName } from './free-name'
import { printedChords } from './layout-choices'
import { useLayoutEdit } from './layout-edit'
import { LayoutChoices, LayoutMeasures, LayoutSection } from './LayoutSection'
import { useNamedStaves } from './use-named-staves'

const FRETS = Array.from({ length: CAPO_FRETS.to + 1 }, (_, fret) => fret)

function CapoFields() {
  const { t } = useTranslation('editor')
  const { layout, change } = useLayoutEdit()
  return (
    <>
      <Picker
        label={t('layout.capo')}
        value={String(layout.capo)}
        options={FRETS.map((fret) => ({
          value: String(fret),
          label: fret === 0 ? t('layout.noCapo') : t('layout.capoFret', { fret }),
        }))}
        onChange={(fret) => change({ capo: Number(fret) })}
      />
      {layout.capo > 0 ? <LayoutChoices of={['capoPlace']} /> : null}
    </>
  )
}

export function ChordsSection() {
  const { layout } = useLayoutEdit()
  const list = useListFormat()
  return (
    <LayoutSection id="chords" value={list(printedChords(layout.chordPrint))}>
      <LayoutChoices of={['chordPlace', 'chordDiagrams']} />
      <CapoFields />
      <LayoutChoices
        of={['chordAlign', 'chordRoots', 'majorSeventh', 'minor', 'diminished', 'halfDiminished']}
      />
      <LayoutMeasures of={['chordDistance']} />
    </LayoutSection>
  )
}

const VOICE_PLACES = ['auto', ...LYRICS_PLACES] as const

function EachVoicePlace() {
  const { t } = useTranslation('editor')
  const { draft, format, change } = useLayoutEdit()
  const staves = useNamedStaves()
  const lines = staves.flatMap(({ staff, name }) => {
    const voices = singingVoices(draft, staff)
    return voices.map((voice) => {
      const own = sungName(name, [voice]) ?? name
      const apart = voices.length > 1 && own === name
      return {
        staff,
        voice,
        label: apart ? t('layout.layouts.voice', { staff: name, n: voice }) : own,
      }
    })
  })
  if (lines.length < 2) return null
  const places = format?.lyricsPlaces ?? {}
  const put = (staff: StaffId, voice: NoteVoice, place: (typeof VOICE_PLACES)[number]) => {
    const { [voice]: _was, ...others } = places[staff] ?? {}
    change({
      lyricsPlaces: {
        ...places,
        [staff]: place === 'auto' ? others : { ...others, [voice]: place },
      },
    })
  }
  return (
    <Group tag="h4" surface="bare" title={t('layout.lyricsPlaces')}>
      {lines.map(({ staff, voice, label }) => (
        <Choice
          field
          key={`${staff} ${voice}`}
          label={label}
          value={places[staff]?.[voice] ?? 'auto'}
          options={VOICE_PLACES.map((place) => ({
            value: place,
            label: t(`layout.voiceLyricsPlaces.${place}`),
          }))}
          onChange={(place) => put(staff, voice, place)}
        />
      ))}
    </Group>
  )
}

export function LyricsSection() {
  const { said } = useLayoutEdit()
  return (
    <LayoutSection id="lyrics" value={said('lyricsPlace')}>
      <LayoutChoices of={['lyricsPlace']} />
      <EachVoicePlace />
      <LayoutChoices of={['verseNumbers']} />
      <LayoutMeasures of={['lyricsDistance', 'verseGap', 'wordGap', 'extenderThickness']} />
    </LayoutSection>
  )
}

const TEXT_GROUPS = [
  { id: 'page', parts: ['title', 'credits'] },
  { id: 'music', parts: ['words', 'chords', 'tempo', 'text'] },
] as const satisfies readonly { id: string; parts: readonly TextPart[] }[]

function FontAndSize({
  part,
  look,
  range,
  onChange,
}: {
  part: string
  look: Pick<TextLook, 'font' | 'size'>
  range: Pick<PointRange, 'min' | 'max' | 'step'>
  onChange: (changed: { readonly font?: TextFont; readonly size?: number }) => void
}) {
  const { t } = useTranslation('editor')
  return (
    <div className="flex items-center gap-2">
      <Picker
        look="bare"
        label={t('layout.textFont', { part })}
        value={look.font}
        options={TEXT_FONTS.map((each) => ({ value: each, label: TEXT_FONT_NAMES[each] }))}
        face={
          <span className="font-normal" style={{ fontFamily: fontFamily(look.font) }}>
            {TEXT_FONT_NAMES[look.font]}
          </span>
        }
        onChange={(font) => onChange({ font })}
        className="min-w-46 flex-1"
      />
      <NumberInput
        label={part}
        unit={t('layout.units.points')}
        min={range.min}
        max={range.max}
        step={range.step}
        value={look.size}
        onChange={(size) => onChange({ size })}
      />
    </div>
  )
}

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
        <Group key={id} tag="h4" surface="bare" title={t(`layout.textGroups.${id}`)}>
          {parts.map((part) => {
            const label = t(`layout.textParts.${part}`)
            const look = text[part]
            return (
              <div key={part} role="group" aria-label={label} className="flex flex-col gap-2">
                <span>{label}</span>
                <FontAndSize
                  part={label}
                  look={look}
                  range={TEXT_POINTS[part]}
                  onChange={(changed) => set(part, changed)}
                />
              </div>
            )
          })}
        </Group>
      ))}
      <OwnStyles />
    </LayoutSection>
  )
}

function OwnStyles() {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const { draft } = useLayoutEdit()
  const { styles } = draft
  const own = (styles?.paragraph ?? []).filter(isOwnStyle)
  const keep = (next: TextStyles) => actions.dispatch({ type: 'textStyles', styles: next })
  return (
    <Group tag="h4" surface="bare" title={t('layout.ownStyles.title')}>
      {own.map((style) => {
        const name = style.name ?? style.id
        const look = paragraphLook(style.id, [styles])
        const change = (changed: Omit<ParagraphStyle, 'id'>) =>
          keep(withParagraphChange(styles, style.id, changed))
        return (
          <div
            key={style.id}
            role="group"
            aria-label={name}
            className="flex flex-col gap-3 border-t border-border pt-3"
          >
            <KeptField
              required
              label={t('layout.ownStyles.name')}
              value={name}
              maxLength={STYLE_NAME_MAX}
              onKeep={(typed) => change({ name: typed })}
            />
            <FontAndSize
              part={name}
              look={look}
              range={{ ...STYLE_POINTS, step: 0.5 }}
              onChange={change}
            />
            <Group>
              {(['bold', 'italic', 'underline'] as const).map((each) => (
                <Row
                  as="switch"
                  key={each}
                  title={t(`layout.ownStyles.${each}`)}
                  checked={look[each]}
                  onCheckedChange={(on) => change({ [each]: on })}
                />
              ))}
            </Group>
            <Button
              tone="destructive-ghost"
              className="-ms-4 self-start"
              onClick={() => keep(withoutStyle(styles, style.id))}
            >
              {t('layout.ownStyles.delete')}
            </Button>
          </div>
        )
      })}
      <Button
        tone="quiet"
        icon={Plus}
        onClick={() =>
          keep(
            withNewStyle(
              styles,
              freeName(
                own.map((style) => style.name ?? ''),
                (n) => t('layout.ownStyles.new', { n }),
              ),
            ),
          )
        }
      >
        {t('layout.ownStyles.add')}
      </Button>
    </Group>
  )
}
