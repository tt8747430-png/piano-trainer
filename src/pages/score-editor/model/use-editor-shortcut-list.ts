import { useTranslation } from 'react-i18next'
import { modifierCaps, useShortcuts, type Combo, type Shortcut } from '@/shared/lib/shortcuts'
import type { CanvasZoom } from '@/shared/ui'
import { toolCaps, type Tool } from './shortcuts'
import { useEditorKeys } from './use-editor-keys'

const STOP_HAIRPIN: Combo = { key: '?' }

export function useEditorShortcutList(run: {
  readonly tool: (tool: Tool) => void
  readonly play: () => void
  readonly replay: () => void
  readonly zoom: CanvasZoom | null
  readonly hand: () => void
}): void {
  const { t } = useTranslation(['editor', 'music'])
  const editorKeys = useEditorKeys()
  const { mac, letters } = editorKeys
  const dorico = letters === 'dorico'
  const { mod, alt, shift } = modifierCaps(mac)
  const keys = (...tools: Tool[]) =>
    tools.flatMap((tool, i) => {
      const each = toolCaps(tool, editorKeys)
      return i === 0 || each.length === 0 ? each : ['·', ...each]
    })
  const bound = (tool: Tool) => toolCaps(tool, editorKeys).length > 0
  const row = (label: string, tool: Tool): Shortcut[] =>
    bound(tool) ? [{ label, shown: keys(tool), run: () => run.tool(tool) }] : []
  const { zoom } = run
  useShortcuts(t('shortcuts.group'), [
    { label: t('shortcuts.play'), shown: [t('shortcuts.space')], run: run.play },
    ...(dorico ? [{ label: t('shortcuts.advance'), shown: [t('shortcuts.space')] }] : []),
    { label: t('shortcuts.replay'), shown: keys('replay'), run: run.replay },
    ...row(t('shortcuts.playFromStart'), 'playFromStart'),
    { label: t('shortcuts.scrub'), shown: keys('scrubBack', 'scrubOn') },
    ...(dorico
      ? [
          { label: t('shortcuts.playOther'), shown: keys('play'), run: () => run.tool('play') },
          { label: t('shortcuts.pitch'), shown: ['A', '–', 'G'] },
          { label: t('shortcuts.pitchAbove'), shown: [alt, shift, 'A', '–', 'G'] },
          {
            label: t('shortcuts.pitchBelow'),
            shown: [...(mac ? ['⌃'] : [mod, alt]), 'A', '–', 'G'],
          },
        ]
      : []),
    { label: t('shortcuts.value'), shown: ['1', '–', '9'] },
    { label: t('shortcuts.dot'), shown: keys('dot'), run: () => run.tool('dot') },
    { label: t('shortcuts.cycleDots'), shown: keys('cycleDots'), run: () => run.tool('cycleDots') },
    { label: t('shortcuts.rest'), shown: keys('restInput'), run: () => run.tool('restInput') },
    {
      label: t('shortcuts.startInput'),
      shown: keys('startInput'),
      run: () => run.tool('startInput'),
    },
    {
      label: t('shortcuts.pitchFirst'),
      shown: keys('pitchFirst'),
      run: () => run.tool('pitchFirst'),
    },
    {
      label: t('shortcuts.forceInput'),
      shown: keys('forceInput'),
      run: () => run.tool('forceInput'),
    },
    { label: t('shortcuts.repeat'), shown: keys('repeat'), run: () => run.tool('repeat') },
    { label: t('shortcuts.grace'), shown: keys('grace'), run: () => run.tool('grace') },
    {
      label: t('shortcuts.acciaccatura'),
      shown: keys('acciaccatura'),
      run: () => run.tool('acciaccatura'),
    },
    { label: t('shortcuts.accidentals'), shown: keys('natural', 'flat', 'sharp') },
    {
      label: t('shortcuts.respell'),
      shown: keys('respell', 'respellBelow'),
      run: () => run.tool('respell'),
    },
    { label: t('shortcuts.courtesy'), shown: keys('courtesy'), run: () => run.tool('courtesy') },
    { label: t('shortcuts.tie'), shown: keys('tie'), run: () => run.tool('tie') },
    { label: t('scissors'), shown: keys('scissors'), run: () => run.tool('scissors') },
    {
      label: t('scissorsEvery'),
      shown: keys('scissorsEvery'),
      run: () => run.tool('scissorsEvery'),
    },
    { label: t('shortcuts.tuplet'), shown: [shift, '2', '–', '8'] },
    ...row(t('shortcuts.endTuplet'), 'endTuplet'),
    {
      label: t('shortcuts.articulations'),
      shown: keys(
        'accent',
        'staccato',
        'marcato',
        'stress',
        'staccatissimo',
        'tenuto',
        'portato',
        'unstress',
      ),
    },
    {
      label: t('shortcuts.annotation'),
      shown: keys('annotation'),
      run: () => run.tool('annotation'),
    },
    { label: t('shortcuts.numeral'), shown: keys('numeral'), run: () => run.tool('numeral') },
    {
      label: t('shortcuts.renameChord'),
      shown: keys('renameChord'),
      run: () => run.tool('renameChord'),
    },
    { label: t('shortcuts.insert'), shown: keys('insert'), run: () => run.tool('insert') },
    {
      label: t('shortcuts.chordInput'),
      shown: keys('chordInput'),
      run: () => run.tool('chordInput'),
    },
    {
      label: t('shortcuts.lockDuration'),
      shown: keys('lockDuration'),
      run: () => run.tool('lockDuration'),
    },
    {
      label: t('nextHere'),
      shown: keys('nextHere'),
      run: () => run.tool('nextHere'),
    },
    {
      label: t('previousHere'),
      shown: keys('previousHere'),
      run: () => run.tool('previousHere'),
    },
    {
      label: t('lockCaret'),
      shown: keys('lockCaret'),
      run: () => run.tool('lockCaret'),
    },
    {
      label: t('shortcuts.insertScope'),
      shown: keys('insertScope'),
      run: () => run.tool('insertScope'),
    },
    {
      label: t('typed.techniques'),
      shown: keys('typeTechniques'),
      run: () => run.tool('typeTechniques'),
    },
    {
      label: t('typed.ornaments'),
      shown: keys('typeOrnaments'),
      run: () => run.tool('typeOrnaments'),
    },
    {
      label: t('typed.repeats'),
      shown: keys('typeRepeats'),
      run: () => run.tool('typeRepeats'),
    },
    {
      label: t('typed.tuplet'),
      shown: keys('typeTuplet'),
      run: () => run.tool('typeTuplet'),
    },
    {
      label: t('typed.clef'),
      shown: keys('typeClef'),
      run: () => run.tool('typeClef'),
    },
    {
      label: t('typed.holds'),
      shown: keys('typeHolds'),
      run: () => run.tool('typeHolds'),
    },
    {
      label: t('typed.bars'),
      shown: keys('typeBars'),
      run: () => run.tool('typeBars'),
    },
    {
      label: t('typed.interval'),
      shown: keys('typeInterval'),
      run: () => run.tool('typeInterval'),
    },
    {
      label: t('typed.moveBy'),
      shown: keys('typeMoveBy'),
      run: () => run.tool('typeMoveBy'),
    },
    { label: t('typed.tempo'), shown: keys('typeTempo'), run: () => run.tool('typeTempo') },
    { label: t('typed.key'), shown: keys('typeKey'), run: () => run.tool('typeKey') },
    { label: t('typed.time'), shown: keys('typeTime'), run: () => run.tool('typeTime') },
    {
      label: t('words.system'),
      shown: keys('textSystem'),
      run: () => run.tool('textSystem'),
    },
    { label: t('voice.next'), shown: keys('nextVoice'), run: () => run.tool('nextVoice') },
    ...(bound('newVoice')
      ? [
          {
            label: t('shortcuts.newVoice'),
            shown: keys('newVoice'),
            run: () => run.tool('newVoice'),
          },
          {
            label: t('shortcuts.newSlashVoice'),
            shown: keys('newSlashVoice'),
            run: () => run.tool('newSlashVoice'),
          },
        ]
      : []),
    { label: t('shortcuts.slur'), shown: keys('slur'), run: () => run.tool('slur') },
    ...row(t('shortcuts.stopSlur'), 'stopSlur'),
    { label: t('shortcuts.hairpins'), shown: keys('cresc', 'dim') },
    { label: t('shortcuts.messa'), shown: keys('messa'), run: () => run.tool('messa') },
    ...(bound('stopHairpin')
      ? [
          {
            label: t('shortcuts.stopHairpin'),
            combo: STOP_HAIRPIN,
            run: () => run.tool('stopHairpin'),
          },
        ]
      : []),
    { label: t('shortcuts.octaveLines'), shown: keys('8va', '8vb') },
    { label: t('shortcuts.trill'), shown: keys('trill'), run: () => run.tool('trill') },
    { label: t('shortcuts.pedal'), shown: keys('pedal'), run: () => run.tool('pedal') },
    { label: t('shortcuts.barAfter'), shown: keys('barAfter'), run: () => run.tool('barAfter') },
    { label: t('shortcuts.barEnd'), shown: keys('barEnd'), run: () => run.tool('barEnd') },
    { label: t('shortcuts.barDelete'), shown: keys('barDelete'), run: () => run.tool('barDelete') },
    { label: t('removeTime'), shown: keys('removeTime'), run: () => run.tool('removeTime') },
    { label: t('shortcuts.newLine'), shown: keys('newLine'), run: () => run.tool('newLine') },
    { label: t('shortcuts.repeats'), shown: keys('repeatStart', 'repeatEnd') },
    {
      label: t('barline.rehearsalMark'),
      shown: keys('rehearsalMark'),
      run: () => run.tool('rehearsalMark'),
    },
    { label: t('shortcuts.grid'), shown: [alt, '[', ']'] },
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
    { label: t('shortcuts.extendStaff'), shown: [shift, '↑', '↓'] },
    ...(toolCaps('crossUp', editorKeys).includes('↑')
      ? []
      : [{ label: t('shortcuts.extendStaves'), shown: [shift, mod, '↑', '↓'] }]),
    { label: t('shortcuts.selectAll'), shown: [mod, 'A'] },
    { label: t('shortcuts.selectMore'), shown: [mod, shift, 'A'] },
    { label: t('shortcuts.escape'), shown: ['Esc'] },
    { label: t('shortcuts.deselect'), shown: [mod, 'D'] },
    { label: t('shortcuts.chordNote'), shown: ['↑', '↓'] },
    { label: t('shortcuts.staff'), shown: [mod, '↑', '↓'] },
    { label: t('shortcuts.voiceStep'), shown: [mod, alt, shift, '↑', '↓'] },
    { label: t('shortcuts.keyStep'), shown: [alt, '↑', '↓'] },
    { label: t('shortcuts.semitone'), shown: [alt, shift, '↑', '↓'] },
    { label: t('shortcuts.octave'), shown: [mod, alt, '↑', '↓'] },
    { label: t('bothStaves'), shown: keys('bothStaves'), run: () => run.tool('bothStaves') },
    { label: t('crossUp'), shown: keys('crossUp'), run: () => run.tool('crossUp') },
    { label: t('crossDown'), shown: keys('crossDown'), run: () => run.tool('crossDown') },
    { label: t('shortcuts.intervalUp'), shown: [alt, '2–8'] },
    { label: t('shortcuts.intervalDown'), shown: [shift, alt, '2–8'] },
    { label: t('shortcuts.length'), shown: [alt, shift, '←', '→'] },
    { label: t('shortcuts.lengthByValue'), shown: [mod, alt, shift, '←', '→'] },
    { label: t('shortcuts.markStep'), shown: [alt, '←', '→'] },
    { label: t('shortcuts.swap'), shown: [mod, alt, '←', '→'] },
    {
      label: t('shortcuts.flip'),
      shown: dorico ? ['F', '·', ...keys('flip')] : keys('flip'),
      run: () => run.tool('flip'),
    },
    { label: t('shortcuts.hide'), shown: keys('hide'), run: () => run.tool('hide') },
    { label: t('shortcuts.answer'), shown: keys('answer'), run: () => run.tool('answer') },
    { label: t('shortcuts.moveMark'), shown: [alt, '↑', '↓'] },
    { label: t('shortcuts.moveMarkFar'), shown: [mod, alt, '↑', '↓'] },
    {
      label: t('shortcuts.resetPosition'),
      shown: keys('resetPosition'),
      run: () => run.tool('resetPosition'),
    },
    { label: t('shortcuts.copyTo'), shown: [alt, t('shortcuts.click')] },
    { label: t('shortcuts.addMark'), shown: [mod, t('shortcuts.click')] },
    { label: t('shortcuts.delete'), shown: ['Backspace'] },
    { label: t('shortcuts.deleteForward'), shown: ['Delete'] },
    { label: t('shortcuts.chord'), shown: keys('chord'), run: () => run.tool('chord') },
    { label: t('shortcuts.lyrics'), shown: keys('lyrics'), run: () => run.tool('lyrics') },
    { label: t('shortcuts.fingering'), shown: keys('fingering'), run: () => run.tool('fingering') },
    { label: t('words.dynamic'), shown: keys('dynamic'), run: () => run.tool('dynamic') },
    { label: t('words.figures'), shown: keys('figures'), run: () => run.tool('figures') },
    { label: t('shortcuts.undo'), shown: [mod, 'Z'] },
    { label: t('shortcuts.redo'), shown: [shift, mod, 'Z'] },
    { label: t('shortcuts.redoOther'), shown: [mod, 'Y'] },
    { label: t('shortcuts.clip'), shown: [mod, 'C', 'X', 'V'] },
    ...(dorico && zoom
      ? [
          {
            label: t('status.hand'),
            combo: { code: 'KeyH' },
            run: run.hand,
          },
          {
            label: t('music:sheet.canvas.zoomIn'),
            combo: { code: 'KeyZ' },
            repeat: true,
            run: () => (zoom.most ? undefined : zoom.zoomIn()),
          },
          {
            label: t('music:sheet.canvas.zoomOut'),
            combo: { code: 'KeyX' },
            repeat: true,
            run: () => (zoom.least ? undefined : zoom.zoomOut()),
          },
        ]
      : []),
  ])
}
