import { Play, Plus, Search, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  ButtonLink,
  Group,
  HeadingAction,
  HeartToggle,
  PlayButton,
  PlayToggle,
  RoundButton,
  RoundLink,
  Row,
  WideLink,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { Live, Show, Specimen } from '../Specimen'

export function Buttons() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Button" about={t('about.Button')}>
        <Show>
          <Button>{t('words.practise')}</Button>
          <Button variant="outline">{t('words.listen')}</Button>
          <Button variant="quiet">{t('words.skip')}</Button>
          <Button variant="ghost">{t('words.cancel')}</Button>
          <Button variant="destructive">{t('words.delete')}</Button>
          <Button size="lg">
            <Play data-icon="inline-start" aria-hidden />
            {t('words.practise')}
          </Button>
          <Button disabled>{t('words.practise')}</Button>
        </Show>
      </Specimen>
      <Specimen name="ButtonLink" about={t('about.ButtonLink')}>
        <Show>
          <ButtonLink variant="outline" href="#ButtonLink">
            {t('words.song')}
          </ButtonLink>
        </Show>
      </Specimen>
      <Specimen name="RoundButton" about={t('about.RoundButton')}>
        <Show>
          <RoundButton label={t('words.search')} icon={Search} />
          <RoundButton label={t('words.add')} icon={Plus} />
          <RoundButton label={t('words.settings')} icon={Settings} disabled />
        </Show>
      </Specimen>
      <Specimen name="PlayButton" about={t('about.PlayButton')}>
        <Live start={false}>
          {(playing, set) => (
            <PlayButton label={t('words.listen')} playing={playing} onClick={() => set(!playing)} />
          )}
        </Live>
      </Specimen>
      <Specimen name="PlayToggle" about={t('about.PlayToggle')}>
        <Live start={false}>
          {(playing, set) => (
            <PlayToggle playing={playing} onClick={() => set(!playing)}>
              {t('words.chord')}
            </PlayToggle>
          )}
        </Live>
      </Specimen>
      <Specimen name="HeartToggle" about={t('about.HeartToggle')}>
        <Live start={true}>
          {(loved, set) => (
            <HeartToggle
              label={t('words.favourite')}
              pressed={loved}
              onToggle={() => set(!loved)}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="RoundLink" about={t('about.RoundLink')}>
        <Show>
          <RoundLink label={t('words.settings')} icon={Settings} render={<a href="#RoundLink" />} />
        </Show>
      </Specimen>
      <Specimen name="WideLink" about={t('about.WideLink')}>
        <Show wide>
          <WideLink label={t('words.practise')} render={<a href="#WideLink" />} />
        </Show>
      </Specimen>
      <Specimen name="HeadingAction" about={t('about.HeadingAction')}>
        <Show wide>
          <Group
            title={t('words.practice')}
            action={<HeadingAction label={t('words.edit')} onClick={() => undefined} />}
          >
            <Row title={t('words.song')} onClick={() => undefined} />
          </Group>
        </Show>
      </Specimen>
    </>
  )
}
