import { Camera, ImageUp, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BIO_MAX, HANDLE, NAME_MAX, type LearnerProfile } from '@/shared/api/profile'
import { avatarOf, createVisitState, useOnline } from '@/shared/lib'
import { cn, useFileChooser } from '@piano/ui/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import {
  Avatar,
  BUILT_IN_AVATARS,
  Choice,
  Group,
  isBuiltInAvatar,
  Row,
  say,
  Sheet,
  StatusMessage,
  Field,
  Button,
} from '@piano/ui'
import { Spinner } from '@piano/ui/primitives/spinner'
import { SettingsScreen } from '@/widgets/settings-screen'
import { ForAccount } from './Guest'
import { LoadingFields, type FormShape } from './LoadingFields'

const SETTLE_MS = 400

type HandleCheck = 'same' | 'invalid' | 'checking' | 'available' | 'taken'

const PROFILE: FormShape = { fields: 3, picture: true }

export function EditProfilePage() {
  const { t } = useTranslation('account')
  return (
    <ForAccount title={t('editProfile.title')} form={PROFILE}>
      <Profile />
    </ForAccount>
  )
}

function Profile() {
  const { t } = useTranslation('account')
  const { state, retry } = useLearnerProfile()
  const online = useOnline()
  if (state.kind === 'ready')
    return <ProfileForm key={state.profile.joined} profile={state.profile} />
  return (
    <SettingsScreen title={t('editProfile.title')}>
      {state.kind === 'loading' && online ? (
        <LoadingFields {...PROFILE} />
      ) : (
        <StatusMessage kind={online ? 'failed' : 'offline'} onRetry={online ? retry : undefined} />
      )}
    </SettingsScreen>
  )
}

const FORM = 'edit-profile'

const useName = createVisitState<string>()
const useHandle = createVisitState<string>()
const useBio = createVisitState<string>()

function ProfileForm({ profile }: { profile: LearnerProfile }) {
  const { t } = useTranslation(['account', 'common'])
  const online = useOnline()
  const { save, port } = useLearnerProfile()
  const { account, auth } = useAccount()
  const learner = account?.id ?? ''
  const [name, setName] = useName(learner, profile.name)
  const [handle, setHandle] = useHandle(learner, profile.handle ?? '')
  const [bio, setBio] = useBio(learner, profile.bio)
  const [saving, setSaving] = useState(false)
  const [photo, setPhoto] = useState(false)
  const check = useHandleCheck(handle, profile.handle, port.handleAvailable)
  const changed =
    name.trim() !== profile.name || bio.trim() !== profile.bio || handle !== (profile.handle ?? '')
  const unchanged = online && !changed
  const ready =
    changed &&
    online &&
    !saving &&
    (check === 'same' || check === 'available') &&
    name.trim() !== ''
  const submit = async () => {
    setSaving(true)
    const result = await save({
      name: name.trim(),
      bio: bio.trim(),
      ...(handle !== (profile.handle ?? '') ? { handle: handle || null } : {}),
    })
    if (result.ok && name.trim() !== profile.name) await auth.updateName(name.trim())
    setSaving(false)
    say(result.ok ? t('editProfile.saved') : t('editProfile.failed'))
  }
  const readOnly = !online
  return (
    <SettingsScreen
      title={t('editProfile.title')}
      actions={
        <Button
          tone="outline"
          type="submit"
          form={FORM}
          disabled={!ready && !unchanged}
          waiting={saving}
          reason={unchanged ? t('common:notYet.change') : undefined}
        >
          {t('editProfile.save')}
        </Button>
      }
    >
      <form
        id={FORM}
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (ready) void submit()
        }}
      >
        <div className="flex flex-col items-center gap-3">
          <Avatar name={name || null} picture={profile.avatar} size="huge" />
          <Button
            tone="outline"
            type="button"
            disabled={readOnly}
            onClick={() => setPhoto(true)}
            icon={Camera}
          >
            {t('editProfile.changePhoto')}
          </Button>
          {readOnly ? (
            <p role="status" className="text-sm text-muted-foreground">
              {t('editProfile.offline')}
            </p>
          ) : null}
        </div>
        <Field
          label={t('editProfile.name')}
          autoComplete="name"
          value={name}
          maxLength={NAME_MAX}
          readOnly={readOnly}
          onChange={setName}
        />
        <div className="flex flex-col gap-1">
          <Field
            label={t('editProfile.username')}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={handle}
            maxLength={24}
            readOnly={readOnly}
            error={check === 'taken' ? t('editProfile.taken') : undefined}
            problem={check === 'invalid' ? t('editProfile.invalid') : undefined}
            onChange={(value) => setHandle(value.toLowerCase().replace(/^@/, ''))}
          />
          {check === 'available' || check === 'checking' ? (
            <p
              role="status"
              className={cn(
                'flex items-center gap-1.5 text-sm',
                check === 'available' ? 'text-link' : 'text-muted-foreground',
              )}
            >
              {check === 'checking' ? <Spinner className="size-3.5" /> : null}
              {t(`editProfile.${check}`)}
            </p>
          ) : null}
        </div>
        <div className="flex flex-col gap-1">
          <Field
            label={t('editProfile.bio')}
            value={bio}
            maxLength={BIO_MAX}
            readOnly={readOnly}
            onChange={setBio}
          />
          <p className="self-end text-sm text-muted-foreground tabular-nums">
            {t('editProfile.count', { count: bio.length, max: BIO_MAX })}
          </p>
        </div>
      </form>
      <PhotoSheet open={photo} onOpenChange={setPhoto} picture={profile.avatar} />
    </SettingsScreen>
  )
}

function useHandleCheck(
  handle: string,
  held: string | null,
  available: (handle: string) => Promise<{ ok: true; value: boolean } | { ok: false }>,
): HandleCheck {
  const [answer, setAnswer] = useState<{ handle: string; free: boolean } | null>(null)
  const same = handle === (held ?? '')
  const valid = handle === '' || HANDLE.test(handle)
  useEffect(() => {
    if (same || !valid || handle === '') return
    let current = true
    const timer = setTimeout(() => {
      void available(handle).then((result) => {
        if (current && result.ok) setAnswer({ handle, free: result.value })
      })
    }, SETTLE_MS)
    return () => {
      current = false
      clearTimeout(timer)
    }
  }, [handle, same, valid, available])
  if (same || handle === '') return 'same'
  if (!valid) return 'invalid'
  if (answer?.handle !== handle) return 'checking'
  return answer.free ? 'available' : 'taken'
}

function PhotoSheet({
  open,
  onOpenChange,
  picture,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  picture: string | null
}) {
  const { t } = useTranslation('account')
  const { save, uploadAvatar, removeAvatar } = useLearnerProfile()
  const done = (ok: boolean) => {
    if (!ok) return say(t('editProfile.photoFailed'))
    say(t('editProfile.saved'))
    onOpenChange(false)
  }
  const choose = async (photo: Blob) => {
    const made = await avatarOf(photo)
    if (!made) return done(false)
    done((await uploadAvatar(made)).ok)
  }
  const file = useFileChooser({
    accept: 'image/*',
    onChoose: ([photo]) => void choose(photo),
  })
  return (
    <Sheet
      laptop="popover"
      open={open}
      onOpenChange={onOpenChange}
      title={t('editProfile.changePhoto')}
    >
      <div className="flex flex-col gap-5 pb-2">
        {file.input}
        <Group>
          <Row title={t('editProfile.upload')} icon={ImageUp} paint="sky" onClick={file.open} />
        </Group>
        <Group surface="bare" title={t('editProfile.pictures')}>
          <Choice
            look="tiles"
            columns={4}
            label={t('editProfile.pictures')}
            value={isBuiltInAvatar(picture) ? picture : null}
            options={Object.keys(BUILT_IN_AVATARS)
              .filter(isBuiltInAvatar)
              .map((id) => ({ value: id, label: t(`editProfile.avatars.${id}`) }))}
            tile={({ value }) => (
              <span className="grid place-items-center p-2">
                <Avatar name={null} picture={value} size="large" />
              </span>
            )}
            onChange={(avatar) => void save({ avatar }).then((result) => done(result.ok))}
          />
        </Group>
        {picture !== null ? (
          <Group>
            <Row
              title={t('editProfile.removePhoto')}
              icon={Trash2}
              paint="sand"
              onClick={() => void removeAvatar().then((result) => done(result.ok))}
            />
          </Group>
        ) : null}
      </div>
    </Sheet>
  )
}
