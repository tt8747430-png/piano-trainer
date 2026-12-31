import { useTranslation } from 'react-i18next'
import { useLayoutGroups } from '@/entities/piece'
import { Picker } from '@piano/ui'
import { CustomLayoutFields, NewLayoutRows } from './CustomLayouts'
import { LinesSection, MarkPlacementSection, PlaybackSection } from './EngravingSections'
import { HouseStyle } from './HouseStyle'
import { LayoutEditContext, useLayoutEditOf } from './layout-edit'
import { ChoiceSection, LayoutSet } from './LayoutSection'
import { BarsSection, PagesSection, StaffNamesSection, StavesSection } from './PageSections'
import { useScoreLayouts } from './use-score-layouts'
import { ChordsSection, LyricsSection, TextSection } from './TextSections'
import {
  CondensingSection,
  CuesSection,
  MultiRestsSection,
  StemsSection,
  VoicesShownSection,
} from './VoiceSections'

export function LayoutPanel() {
  const { t } = useTranslation('editor')
  const { shown, open } = useScoreLayouts()
  const edit = useLayoutEditOf(shown)
  const { custom, draft, kind, players, ref } = edit
  const groups = useLayoutGroups(draft)
  return (
    <LayoutEditContext value={edit}>
      <Picker
        look="bare"
        label={t('layout.layouts.label')}
        value={ref}
        groups={groups}
        onChange={open}
      />
      <NewLayoutRows />
      {custom ? <CustomLayoutFields custom={custom} /> : null}
      <LayoutSet title={t('layout.sets.page')}>
        <PagesSection />
        <StavesSection />
        <ChoiceSection id="hideEmpty" of={['hideEmpty']} />
        <StaffNamesSection />
        <ChoiceSection id="instrumentChanges" of={['instrumentChanges']} />
        <BarsSection />
        <ChoiceSection id="barNumbers" of={['barNumbers', 'barNumberFrame']} />
      </LayoutSet>
      <LayoutSet title={t('layout.sets.voices')}>
        <VoicesShownSection />
        <StemsSection />
        <ChoiceSection id="voiceRests" of={['voiceRests']} />
        <MultiRestsSection />
        {kind === 'part' && players.length > 0 ? <CuesSection /> : <CondensingSection />}
        <ChoiceSection id="answers" of={['answers']} />
      </LayoutSet>
      <LayoutSet title={t('layout.sets.notation')}>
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
      </LayoutSet>
      <LayoutSet title={t('layout.sets.text')}>
        <ChordsSection />
        <LyricsSection />
        <TextSection />
        <ChoiceSection id="font" of={['font']} />
      </LayoutSet>
      <LayoutSet title={t('layout.sets.engraving')}>
        <LinesSection />
        <MarkPlacementSection />
        <PlaybackSection />
      </LayoutSet>
      {kind === 'score' ? <HouseStyle /> : null}
    </LayoutEditContext>
  )
}
