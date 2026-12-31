import { GroupsHeaded, NamedPickers, TileDrop } from '@piano/ui/music'
import { selectPaletteNames, useSettings } from '@/entities/settings'
import {
  chooseNoteAt,
  PALETTE_CATEGORIES,
  type FieldKind,
  type PaletteCategory,
} from '@/features/edit-score'
import { TextCursorInput } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ToolsPaused } from '@piano/ui'
import { BarSections } from './BarKeys'
import { CommentKeys } from './CommentKeys'
import { ProofList } from './ProofList'
import { ARTICULATIONS } from './key-lists'
import { DynamicKeys, HoldKeys, OrnamentKeys, TechniqueKeys, UprightKeys } from './MarkKeys'
import { NoteKeys, PitchKeys } from './NoteKeys'
import { PaletteAt } from './PaletteAt'
import {
  CommandKey,
  CommandKeys,
  FoldingPaletteGroup,
  HeadedPickerGroup,
  KeyGrid,
  PaletteFold,
  PaletteSection,
  WrittenKeys,
} from './palette-keys'
import type { FreeColumns } from './palette-place'
import { RecentKeys } from './RecentKeys'
import { ScoreKeyPalette } from './ScoreKeyPalette'
import { ClefKeys, RepeatKeys } from './RepeatKeys'
import { TempoKeys } from './TempoKeys'
import { SymbolKeys, TextKeys } from './TextKeys'
import { TimePicker } from './TimePicker'
import { useCategoryWait } from './use-category-wait'

function Category({ category }: { category: PaletteCategory }) {
  const { t } = useTranslation('editor')
  const waits = useCategoryWait(category)
  const title = t(`palette.category.${category}`)
  return (
    <PaletteSection category={category} title={title}>
      <PaletteFold lined fold={`palette.${category}`} title={title}>
        <ToolsPaused value={waits}>
          <TypedTools category={category} />
        </ToolsPaused>
      </PaletteFold>
    </PaletteSection>
  )
}

const TYPED_IN = {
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
} as const satisfies Partial<Record<PaletteCategory, FieldKind>>

const isTypedIn = (category: PaletteCategory): category is keyof typeof TYPED_IN =>
  Object.hasOwn(TYPED_IN, category)

export function TypedTools({ category }: { category: PaletteCategory }) {
  return (
    <>
      {isTypedIn(category) ? (
        <WrittenKeys written="name">
          <CommandKey
            command={`score/field-${TYPED_IN[category]}`}
            picture={<TextCursorInput aria-hidden />}
          />
        </WrittenKeys>
      ) : null}
      <Tools category={category} />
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
          <CommandKeys
            commands={[
              ...ARTICULATIONS,
              'score/line-slur',
              'score/flip',
              'score/hide',
              'score/answer',
              'score/nudge-up',
              'score/nudge-down',
              'score/reset-position',
              'score/field-fingering',
            ]}
          />
        </KeyGrid>
      )
    case 'ornaments':
      return <OrnamentKeys />
    case 'holds':
      return <HoldKeys />
    case 'techniques':
      return <TechniqueKeys />
    case 'lines':
      return (
        <>
          <FoldingPaletteGroup fold="lines/brackets" title={t('palette.groups.brackets')}>
            <KeyGrid>
              <CommandKeys
                commands={[
                  'score/line-bracket',
                  'score/line-bracket-dashed',
                  'score/line-bracket-dotted',
                  'score/line-bracket-start',
                  'score/line-bracket-end',
                ]}
              />
            </KeyGrid>
          </FoldingPaletteGroup>
          <FoldingPaletteGroup fold="lines/lines" title={t('palette.groups.lines')}>
            <KeyGrid>
              <CommandKeys
                commands={[
                  'score/line-line',
                  'score/line-line-dashed',
                  'score/line-line-arrow',
                  'score/line-line-dashed-arrow',
                  'score/line-line-wavy',
                  'score/line-line-thick',
                  'score/line-line-widening',
                  'score/line-line-narrowing',
                  'score/field-lineWords',
                ]}
              />
            </KeyGrid>
          </FoldingPaletteGroup>
          <FoldingPaletteGroup fold="lines/notes" title={t('palette.groups.noteLines')}>
            <KeyGrid>
              <CommandKeys
                commands={[
                  'score/line-noteLine',
                  'score/line-noteLine-dashed',
                  'score/line-noteLine-arrow',
                  'score/line-noteLine-dashed-arrow',
                  'score/line-noteLine-wavy',
                ]}
              />
            </KeyGrid>
          </FoldingPaletteGroup>
          <UprightKeys />
        </>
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
    case 'proofreading':
      return <ProofList />
    case 'dynamics':
      return <DynamicKeys />
    case 'bars':
      return <BarSections />
    case 'tempo':
      return <TempoKeys />
    case 'clef':
      return <ClefKeys />
    case 'key':
      return <ScoreKeyPalette />
    case 'time':
      return <TimePicker />
    case 'repeats':
      return <RepeatKeys />
    case 'text':
      return <TextKeys />
  }
}

export function Sections() {
  return (
    <GroupsHeaded value={HeadedPickerGroup}>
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
  const names = useSettings(selectPaletteNames)
  return (
    <NamedPickers value={names}>
      <TileDrop value={chooseNoteAt}>
        <PaletteAt columns={FREE_COLUMNS_OF[category] ?? 4}>{children}</PaletteAt>
      </TileDrop>
    </NamedPickers>
  )
}
