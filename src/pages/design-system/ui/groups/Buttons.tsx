import { Plus, Search, Settings, Turtle } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button, Group, MarkButton, PlayButton, Row } from '@piano/ui'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined

export function Buttons() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Button">
        <Show>
          <Button>{t('words.save')}</Button>
          <Button tone="outline">{t('words.edit')}</Button>
        </Show>
        <Show title={t('shows.tones')}>
          <Button>{t('words.save')}</Button>
          <Button tone="outline">{t('words.edit')}</Button>
          <Button tone="quiet">{t('words.skip')}</Button>
          <Button tone="ghost">{t('words.cancel')}</Button>
          <Button tone="link">{t('words.show')}</Button>
          <Button tone="destructive">{t('words.delete')}</Button>
          <Button tone="destructive-ghost">{t('words.delete')}</Button>
        </Show>
        <Show title={t('shows.icon')}>
          <Button icon={Plus}>{t('words.add')}</Button>
          <Button tone="outline" icon={Settings}>
            {t('words.settings')}
          </Button>
        </Show>
        <Show title={t('shows.iconAlone')}>
          <Button label={t('words.add')} icon={Plus} />
          <Button tone="primary" label={t('words.add')} icon={Plus} />
          <Button tone="ghost" label={t('words.search')} icon={Search} />
        </Show>
        <Show title={t('shows.sizes')}>
          <Button>{t('words.save')}</Button>
          <Button size="large">{t('words.save')}</Button>
        </Show>
        <Show wide title={t('shows.wide')}>
          <Button wide>{t('words.save')}</Button>
        </Show>
        <Show title={t('shows.wraps')}>
          <div className="w-44">
            <Button wraps tone="outline">
              {t('words.offlineDetail')}
            </Button>
          </div>
        </Show>
        <Live<boolean> start title={t('shows.stays')}>
          {(pressed, set) => (
            <Button tone="outline" pressed={pressed} onClick={() => set(!pressed)}>
              {t('words.loop')}
            </Button>
          )}
        </Live>
        <Show title={t('shows.disabled')}>
          <Button disabled>{t('words.save')}</Button>
          <Button tone="outline" reason={t('words.tieReason')}>
            {t('words.tie')}
          </Button>
          <Button waiting>{t('words.save')}</Button>
        </Show>
        <Show title={t('kinds.opens')}>
          <Button render={<a href="#Button" />}>{t('words.songs')}</Button>
          <Button label={t('words.settings')} icon={Settings} render={<a href="#Button" />} />
        </Show>
        <Show title={t('shows.leaves')}>
          <Button leaves="back" onClick={nothing} />
          <Button leaves="close" onClick={nothing} />
        </Show>
        <Show title={t('shows.drags')}>
          <Button drags label={t('words.move')} />
        </Show>
      </Specimen>
      <Specimen name="PlayButton">
        <Live start={false}>
          {(playing, set) => (
            <PlayButton
              labelled
              label={t('words.listen')}
              playing={playing}
              onPlay={() => set(!playing)}
            />
          )}
        </Live>
        <Live start={false} title={t('shows.iconAlone')}>
          {(playing, set) => (
            <PlayButton label={t('words.listen')} playing={playing} onPlay={() => set(!playing)} />
          )}
        </Live>
        <Live start={false} title={t('shows.mainPlay')}>
          {(playing, set) => (
            <PlayButton
              size="large"
              resumes
              label={t('words.listen')}
              playing={playing}
              onPlay={() => set(!playing)}
            />
          )}
        </Live>
        <Live start={false} title={t('shows.withMenu')}>
          {(playing, set) => (
            <PlayButton
              labelled
              label={t('words.practise')}
              playing={playing}
              onPlay={() => set(!playing)}
              menu={{
                label: t('words.actions'),
                actions: [
                  { key: 'slow', label: t('words.slower'), icon: Turtle, onSelect: nothing },
                ],
              }}
            />
          )}
        </Live>
        <Live start={false} title={t('shows.chordTile')}>
          {(playing, set) => (
            <PlayButton label={t('words.chord')} playing={playing} onPlay={() => set(!playing)}>
              {t('words.chord')}
            </PlayButton>
          )}
        </Live>
      </Specimen>
      <Specimen name="MarkButton">
        <Live start={true}>
          {(on, set) => <MarkButton mark="favourite" on={on} onToggle={() => set(!on)} />}
        </Live>
        <Live start={true} title={t('words.learned')}>
          {(on, set) => <MarkButton mark="learned" on={on} onToggle={() => set(!on)} />}
        </Live>
        <Live start={false} title={t('shows.labelledPlay')}>
          {(on, set) => <MarkButton labelled mark="learned" on={on} onToggle={() => set(!on)} />}
        </Live>
        <Live start={false} wide title={t('shows.inARowOfList')}>
          {(on, set) => (
            <Group label={t('words.songs')}>
              <Row
                title={t('words.song')}
                detail={t('words.composer')}
                onClick={nothing}
                controls={<MarkButton mark="favourite" on={on} onToggle={() => set(!on)} />}
              />
            </Group>
          )}
        </Live>
      </Specimen>
    </>
  )
}
