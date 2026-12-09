import { useTranslation } from 'react-i18next'
import { modifierCaps, useShortcuts, useShortcutsPlatform } from '@/shared/lib/shortcuts'
import { toolCaps, type Tool } from './shortcuts'

export function useEditorShortcutList(): void {
  const { t } = useTranslation('editor')
  const caps = modifierCaps(useShortcutsPlatform())
  const { mod, alt, shift } = caps
  const keys = (...tools: Tool[]) =>
    tools.flatMap((tool, i) => {
      const each = toolCaps(tool, caps)
      return i === 0 ? each : each.slice(-1)
    })
  useShortcuts(t('shortcuts.group'), [
    { label: t('shortcuts.play'), shown: [t('shortcuts.space')] },
    { label: t('shortcuts.value'), shown: ['1', '–', '7'] },
    { label: t('shortcuts.dot'), shown: keys('dot') },
    { label: t('shortcuts.doubleDot'), shown: keys('doubleDot') },
    { label: t('shortcuts.rest'), shown: keys('rest') },
    { label: t('shortcuts.repeat'), shown: keys('repeat') },
    { label: t('shortcuts.grace'), shown: keys('grace') },
    { label: t('shortcuts.acciaccatura'), shown: keys('acciaccatura') },
    { label: t('shortcuts.accidentals'), shown: keys('natural', 'sharp', 'flat') },
    { label: t('shortcuts.respell'), shown: keys('respell') },
    { label: t('shortcuts.courtesy'), shown: keys('courtesy') },
    { label: t('shortcuts.tie'), shown: keys('tie') },
    { label: t('shortcuts.tuplet'), shown: [shift, '2', '–', '8'] },
    { label: t('shortcuts.annotation'), shown: keys('annotation') },
    { label: t('shortcuts.numeral'), shown: keys('numeral') },
    { label: t('shortcuts.renameChord'), shown: keys('renameChord') },
    { label: t('shortcuts.mode'), shown: keys('mode') },
    { label: t('voice.two'), shown: keys('voiceTwo') },
    { label: t('shortcuts.slur'), shown: keys('slur') },
    { label: t('shortcuts.hairpins'), shown: keys('cresc', 'dim') },
    { label: t('shortcuts.octaveLines'), shown: keys('8va', '8vb') },
    { label: t('shortcuts.trill'), shown: keys('trill') },
    { label: t('shortcuts.pedal'), shown: keys('pedal') },
    { label: t('shortcuts.barAfter'), shown: keys('barAfter') },
    { label: t('shortcuts.barEnd'), shown: keys('barEnd') },
    { label: t('shortcuts.barDelete'), shown: keys('barDelete') },
    { label: t('shortcuts.newLine'), shown: keys('newLine') },
    { label: t('shortcuts.repeats'), shown: keys('repeatStart', 'repeatEnd') },
    { label: t('barline.rehearsalMark'), shown: keys('rehearsalMark') },
    { label: t('shortcuts.keypad'), shown: [t('shortcuts.keypadKeys')] },
    { label: t('shortcuts.step'), shown: ['←', '→'] },
    { label: t('shortcuts.bar'), shown: [mod, '←', '→'] },
    { label: t('shortcuts.line'), shown: ['Enter'] },
    { label: t('shortcuts.lineBack'), shown: [shift, 'Enter'] },
    { label: t('shortcuts.ends'), shown: ['Home', 'End'] },
    { label: t('goToBar.title'), shown: [mod, 'G'] },
    { label: t('shortcuts.extend'), shown: [shift, '←', '→'] },
    { label: t('shortcuts.extendBar'), shown: [shift, mod, '←', '→'] },
    { label: t('shortcuts.extendEnds'), shown: [shift, 'Home', 'End'] },
    { label: t('shortcuts.selectAll'), shown: [mod, 'A'] },
    { label: t('shortcuts.selectMore'), shown: [mod, shift, 'A'] },
    { label: t('shortcuts.deselect'), shown: ['Esc'] },
    { label: t('shortcuts.chordNote'), shown: [alt, '↑', '↓'] },
    { label: t('shortcuts.staff'), shown: [mod, alt, '↑', '↓'] },
    { label: t('shortcuts.voiceStep'), shown: [alt, shift, '↑', '↓'] },
    { label: t('shortcuts.keyStep'), shown: ['↑', '↓'] },
    { label: t('shortcuts.semitone'), shown: [shift, '↑', '↓'] },
    { label: t('shortcuts.octave'), shown: [mod, '↑', '↓'] },
    { label: t('crossUp'), shown: [mod, shift, '↑'] },
    { label: t('crossDown'), shown: [mod, shift, '↓'] },
    { label: t('shortcuts.intervalUp'), shown: [alt, '2–8'] },
    { label: t('shortcuts.intervalDown'), shown: [shift, alt, '2–8'] },
    { label: t('shortcuts.length'), shown: [alt, shift, '←', '→'] },
    { label: t('shortcuts.markStep'), shown: [alt, '←', '→'] },
    { label: t('shortcuts.swap'), shown: [mod, alt, '←', '→'] },
    { label: t('shortcuts.flip'), shown: keys('flip') },
    { label: t('shortcuts.hide'), shown: keys('hide') },
    { label: t('shortcuts.copyTo'), shown: [alt, t('shortcuts.click')] },
    { label: t('shortcuts.addMark'), shown: [mod, t('shortcuts.click')] },
    { label: t('shortcuts.delete'), shown: ['Backspace'] },
    { label: t('shortcuts.chord'), shown: keys('chord') },
    { label: t('shortcuts.lyrics'), shown: keys('lyrics') },
    { label: t('shortcuts.fingering'), shown: keys('fingering') },
    { label: t('shortcuts.undo'), shown: [mod, 'Z'] },
    { label: t('shortcuts.redo'), shown: [shift, mod, 'Z'] },
    { label: t('shortcuts.clip'), shown: [mod, 'C', 'X', 'V'] },
  ])
}
