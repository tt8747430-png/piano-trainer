import { GroupsHeaded, PickerLayoutContext } from '@piano/ui/music'
import {
  chosenNotes,
  useEditorState,
  categoryWait,
  PALETTE_CATEGORIES,
  RECENT_FROM,
  type PaletteCategory,
} from '@/features/edit-score'
import { type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectPaletteRecent, useSettings } from '@/entities/settings'
import { ToolsPaused } from '@piano/ui'
import { BarSections } from './BarKeys'
import { FieldKey, FieldRow } from './FieldKey'
import type { FieldKey as Field } from './field-keys'
import { FlipKey } from './FlipKey'
import { AnswerKey } from './AnswerKey'
import { HideKey } from './HideKey'
import { MoveMarkKeys } from './MoveMarkKeys'
import { ScoreKeyPalette } from './ScoreKeyPalette'
import { LineKeys } from './LineKeys'
import {
  SwingKeys,
  ArticulationKeys,
  DynamicKeys,
  HoldKeys,
  JazzKeys,
  OrnamentKeys,
  PedalKeys,
  PedalLevelKeys,
  MergePedalsKey,
  SplitPedalsKey,
  TechniqueKeys,
  TwoNoteTremoloKeys,
} from './MarkKeys'
import { NoteKeys, PitchKeys } from './NoteKeys'
import {
  FreeTiles,
  type FreeColumns,
  PaletteFormContext,
  RecentTools,
  TypedOnTop,
} from './palette-form'
import { PaletteFold, KeyGrid, PaletteSection, FoldingPaletteGroup } from './palette-keys'
import { ClefKeys, SymbolKeys, RepeatKeys, TempoKeys, TextKeys } from './ScoreKeys'
import { CommentKeys } from './CommentKeys'
import { TimePicker } from './TimePicker'

function Category({ category }: { category: PaletteCategory }) {
  const { t } = useTranslation('editor')
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, chosenNotes(state).length > 0),
  )
  const title = t(`palette.category.${category}`)
  return (
    <PaletteSection category={category} title={title}>
      <PaletteFold fold={`palette.${category}`} title={title}>
        <ToolsPaused value={waits ? t(`reason.${waits}`) : null}>
          <TypedTools category={category} />
        </ToolsPaused>
      </PaletteFold>
    </PaletteSection>
  )
}

const TYPED_IN: Partial<Record<PaletteCategory, Field>> = {
  clef: 'clef',
  key: 'key',
  time: 'time',
  tempo: 'tempo',
  dynamics: 'dynamic',
  ornaments: 'ornaments',
  repeats: 'repeats',
  bars: 'bars',
  holds: 'holds',
  techniques: 'techniques',
}

export function TypedTools({ category }: { category: PaletteCategory }) {
  const field = TYPED_IN[category]
  if (!field) return <Tools category={category} />
  return (
    <>
      <FieldRow field={field} />
      <TypedOnTop value>
        <Tools category={category} />
      </TypedOnTop>
    </>
  )
}

function Tools({ category }: { category: PaletteCategory }) {
  const { t } = useTranslation('editor')
  switch (category) {
    case 'recent':
      return <RecentKeys />
    case 'notes':
      return <NoteKeys />
    case 'pitch':
      return <PitchKeys />
    case 'articulations':
      return (
        <KeyGrid>
          <ArticulationKeys />
          <LineKeys lines={['slur']} />
          <FlipKey />
          <HideKey />
          <AnswerKey />
          <MoveMarkKeys />
          <FieldKey field="fingering" />
        </KeyGrid>
      )
    case 'ornaments':
      return (
        <KeyGrid>
          <OrnamentKeys />
          <LineKeys lines={['trill-line']} />
          <JazzKeys />
          <TwoNoteTremoloKeys />
          <FieldKey field="ornaments" />
        </KeyGrid>
      )
    case 'holds':
      return <HoldKeys />
    case 'techniques':
      return (
        <KeyGrid>
          <PedalKeys />
          <PedalLevelKeys />
          <MergePedalsKey />
          <SplitPedalsKey />
          <TechniqueKeys />
          <FieldKey field="techniques" />
        </KeyGrid>
      )
    case 'lines':
      return (
        <KeyGrid>
          <LineKeys
            lines={[
              'bracket',
              'bracket-dashed',
              'bracket-dotted',
              'line',
              'line-dashed',
              'line-arrow',
              'line-dashed-arrow',
              'line-wavy',
            ]}
          />
        </KeyGrid>
      )
    case 'comments':
      return (
        <>
          <FoldingPaletteGroup fold="comments/comments" title={t('palette.groups.comments')}>
            <CommentKeys />
          </FoldingPaletteGroup>
          <SymbolKeys />
        </>
      )
    case 'dynamics':
      return <DynamicKeys />
    case 'bars':
      return (
        <BarSections
          after={
            <>
              <FieldKey field="bars" />
              <SwingKeys />
            </>
          }
        />
      )
    case 'tempo':
      return <TempoKeys />
    case 'clef':
      return (
        <>
          <ClefKeys />
          <KeyGrid>
            <FieldKey field="clef" />
          </KeyGrid>
        </>
      )
    case 'key':
      return <ScoreKeyPalette after={<FieldKey field="key" />} />
    case 'time':
      return <TimePicker after={<FieldKey field="time" />} />
    case 'repeats':
      return (
        <>
          <RepeatKeys />
          <KeyGrid>
            <FieldKey field="repeats" />
          </KeyGrid>
        </>
      )
    case 'text':
      return <TextKeys />
  }
}

function RecentKeys() {
  const { t } = useTranslation('editor')
  const recent = useSettings(selectPaletteRecent)
  return (
    <KeyGrid label={t('palette.category.recent')}>
      <RecentTools value={recent}>
        {RECENT_FROM.map((category) => (
          <RecentFrom key={category} category={category} />
        ))}
      </RecentTools>
    </KeyGrid>
  )
}

function RecentFrom({ category }: { category: PaletteCategory }) {
  const { t } = useTranslation('editor')
  const waits = useEditorState((state) =>
    categoryWait(category, state.layer, chosenNotes(state).length > 0),
  )
  return (
    <ToolsPaused value={waits ? t(`reason.${waits}`) : null}>
      <Tools category={category} />
    </ToolsPaused>
  )
}

export function Laid({ children }: { children: ReactNode }) {
  return (
    <PaletteFormContext value="grid">
      <PickerLayoutContext value="palette">{children}</PickerLayoutContext>
    </PaletteFormContext>
  )
}

export function Sections() {
  return (
    <GroupsHeaded value>
      {PALETTE_CATEGORIES.map((category) => (
        <CategoryColumns key={category} category={category}>
          <Category category={category} />
        </CategoryColumns>
      ))}
    </GroupsHeaded>
  )
}

const FREE_COLUMNS_OF: Partial<Record<PaletteCategory, FreeColumns>> = {
  dynamics: 3,
  tempo: 'words',
}

export function CategoryColumns({
  category,
  children,
}: {
  category: PaletteCategory
  children: ReactNode
}) {
  return <FreeTiles value={FREE_COLUMNS_OF[category] ?? 4}>{children}</FreeTiles>
}
