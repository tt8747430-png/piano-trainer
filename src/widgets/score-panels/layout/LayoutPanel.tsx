import { useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLayoutGroups, type LayoutRef } from '@/entities/piece'
import type { EditSearch } from '@/features/edit-score'
import { Group, Picker } from '@piano/ui'
import { CustomLayoutFields, NewLayoutRows } from './CustomLayouts'
import { LinesSection, MarkPlacementSection, PlaybackSection } from './EngravingSections'
import { HouseStyle } from './HouseStyle'
import { LayoutEditContext, useLayoutEditOf } from './layout-edit'
import { ChoiceSection } from './LayoutSection'
import { BarsSection, PagesSection, StaffNamesSection, StavesSection } from './PageSections'
import { ChordsSection, LyricsSection, TextSection } from './TextSections'
import {
  CondensingSection,
  CuesSection,
  MultiRestsSection,
  StemsSection,
  VoicesShownSection,
} from './VoiceSections'

function useShownRef() {
  const { layout: shownTab = 'score' }: Partial<EditSearch> = useSearch({ strict: false })
  const tab: LayoutRef = /^(part|custom):/.test(shownTab) ? shownTab : 'score'
  const [followed, setFollowed] = useState(tab)
  const [of, setOf] = useState<LayoutRef>(tab)
  if (followed !== tab) {
    setFollowed(tab)
    setOf(tab)
  }
  return [of, setOf] as const
}

export function LayoutPanel() {
  const { t } = useTranslation('editor')
  const [of, setOf] = useShownRef()
  const edit = useLayoutEditOf(of)
  const { custom, draft, kind, players, ref } = edit
  const groups = useLayoutGroups(draft)
  return (
    <LayoutEditContext value={edit}>
      <Picker
        look="bare"
        label={t('layout.layouts.label')}
        value={ref}
        groups={groups}
        onChange={setOf}
      />
      <NewLayoutRows onShow={setOf} />
      {custom ? <CustomLayoutFields custom={custom} /> : null}
      <Group title={t('layout.sets.page')}>
        <PagesSection />
        <StavesSection />
        <ChoiceSection id="hideEmpty" of={['hideEmpty']} />
        <StaffNamesSection />
        <ChoiceSection id="instrumentChanges" of={['instrumentChanges']} />
        <BarsSection />
        <ChoiceSection id="barNumbers" of={['barNumbers', 'barNumberFrame']} />
      </Group>
      <Group title={t('layout.sets.voices')}>
        <VoicesShownSection />
        <StemsSection />
        <ChoiceSection id="voiceRests" of={['voiceRests']} />
        <MultiRestsSection />
        {kind === 'part' && players.length > 0 ? <CuesSection /> : <CondensingSection />}
        <ChoiceSection id="answers" of={['answers']} />
      </Group>
      <Group title={t('layout.sets.notation')}>
        <ChoiceSection id="pitch" of={['pitch']} />
        <ChoiceSection
          id="accidentals"
          of={['accidentals', 'courtesy', 'quarterTones', 'keyCancellation']}
        />
        <ChoiceSection
          id="beams"
          of={['beams', 'beamRests', 'syncopations']}
          says={['beams', 'beamRests']}
        />
        <ChoiceSection
          id="tuplets"
          of={['tupletNumber', 'tupletBracket']}
          says={['tupletNumber', 'tupletBracket']}
        />
      </Group>
      <Group title={t('layout.sets.text')}>
        <ChordsSection />
        <LyricsSection />
        <TextSection />
        <ChoiceSection id="font" of={['font']} />
      </Group>
      <Group title={t('layout.sets.engraving')}>
        <LinesSection />
        <MarkPlacementSection />
        <PlaybackSection />
      </Group>
      {kind === 'score' ? <HouseStyle /> : null}
    </LayoutEditContext>
  )
}
