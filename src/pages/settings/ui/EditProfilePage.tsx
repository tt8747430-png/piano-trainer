import { Camera, ImageUp, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { BIO_MAX, HANDLE, NAME_MAX, type LearnerProfile } from '@/shared/api/profile'
import { avatarOf, createVisitState, useOnline } from '@/shared/lib'
import { cn } from '@piano/ui/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import {
  Avatar,
  BUILT_IN_AVATARS,
  FormField,
  Group,
  isBuiltInAvatar,
  Row,
  say,
  Sheet,
  SheetContent,
} from '@piano/ui'
import { Spinner } from '@piano/ui/primitives/spinner'
import { Button } from '@piano/ui/primitives/button'
import { SettingsScreen } from '@/widgets/settings-screen'
import { ForAccount } from './Guest'

const SETTLE_MS = 400

type HandleCheck = 'same' | 'invalid' | 'checking' | 'available' | 'taken'

export function EditProfilePage() {
  const { t } = useTranslation('account')
  return (
    <ForAccount title={t('editProfile.title')}>
      <Profile />
    </ForAccount>
  )
}

function Profile() {
  const { t } = useTranslation('account')
  const { state } = useLearnerProfile()
  const online = useOnline()
  if (state.kind === 'ready')
    return <ProfileForm key={state.profile.joined} profile={state.profile} />
  return (
    <SettingsScreen title={t('editProfile.title')}>
      {state.kind === 'loading' && online ? (
        <p role="status" className="text-muted-foreground">
          {t('editProfile.loading')}
        </p>
      ) : (
        <p className="text-muted-foreground">{t('editProfile.offline')}</p>
      )}
    </SettingsScreen>
  )
}

const FORM = 'edit-profile'

const useName = createVisitState<string>()
const useHandle = createVisitState<string>()
const useBio = createVisitState<string>()

function ProfileForm({ profile }: { profile: LearnerProfile }) {
  const { t } = useTranslation('account')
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
        <Button type="submit" form={FORM} variant="outline" disabled={!ready}>
          {saving ? <Spinner data-icon="inline-start" /> : null}
          {saving ? t('editProfile.saving') : t('editProfile.save')}
        </Button>
      }
    >
      <form
        id={FORM}
        noValidate
        className="flex flex-col gap-7"
        onSubmit={(event) => {
          event.preventDefault()
          if (ready) void submit()
        }}
      >
        <div className="flex flex-col items-center gap-3">
          <Avatar name={name || null} picture={profile.avatar} size="hero" />
          <Button
            type="button"
            variant="outline"
            disabled={readOnly}
            onClick={() => setPhoto(true)}
          >
            <Camera data-icon="inline-start" aria-hidden />
            {t('editProfile.changePhoto')}
          </Button>
          {readOnly ? (
            <p role="status" className="text-sm text-muted-foreground">
              {t('editProfile.offline')}
            </p>
          ) : null}
        </div>
        <FormField
          label={t('editProfile.name')}
          autoComplete="name"
          value={name}
          maxLength={NAME_MAX}
          readOnly={readOnly}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="flex flex-col gap-1">
          <FormField
            label={t('editProfile.username')}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={handle}
            maxLength={24}
            readOnly={readOnly}
            error={check === 'invalid' || check === 'taken' ? t(`editProfile.${check}`) : undefined}
            onChange={(event) => setHandle(event.target.value.toLowerCase().replace(/^@/, ''))}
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
          <FormField
            label={t('editProfile.bio')}
            value={bio}
            maxLength={BIO_MAX}
            readOnly={readOnly}
            onChange={(event) => setBio(event.target.value)}
          />
          <p className="self-end text-sm text-muted-foreground tabular-nums">
            {t('editProfile.count', { count: bio.length, max: BIO_MAX })}
          </p>
        </div>
      </form>
      <PhotoSheet open={photo} onOpenChange={setPhoto} hasPhoto={profile.avatar !== null} />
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
  hasPhoto,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  hasPhoto: boolean
}) {
  const { t } = useTranslation('account')
  const { save, uploadAvatar, removeAvatar } = useLearnerProfile()
  const file = useRef<HTMLInputElement>(null)
  const done = (ok: boolean) => {
    if (!ok) return say(t('editProfile.photoFailed'))
    say(t('editProfile.saved'))
    onOpenChange(false)
  }
  const choose = async (picture: Blob) => {
    const made = await avatarOf(picture)
    if (!made) return done(false)
    done((await uploadAvatar(made)).ok)
  }
  return (
    <Sheet at={{}} open={open} onOpenChange={onOpenChange}>
      <SheetContent title={t('editProfile.changePhoto')}>
        <div className="flex flex-col gap-5 pb-2">
          <input
            ref={file}
            type="file"
            accept="image/*"
            hidden
            onChange={(event) => {
              const picked = event.target.files?.[0]
              event.target.value = ''
              if (picked) void choose(picked)
            }}
          />
          <Group>
            <Row
              title={t('editProfile.upload')}
              icon={ImageUp}
              paint="sky"
              onClick={() => file.current?.click()}
            />
          </Group>
          <Group title={t('editProfile.pictures')}>
            <ul className="grid grid-cols-4 gap-3 sm:grid-cols-6">
              {Object.keys(BUILT_IN_AVATARS)
                .filter(isBuiltInAvatar)
                .map((id) => (
                  <li key={id} className="grid place-items-center">
                    <button
                      type="button"
                      aria-label={t(`editProfile.avatars.${id}`)}
                      className="rounded-control focus-visible:outline-offset-2"
                      onClick={() => void save({ avatar: id }).then((result) => done(result.ok))}
                    >
                      <Avatar name={null} picture={id} size="row" />
                    </button>
                  </li>
                ))}
            </ul>
          </Group>
          {hasPhoto ? (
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
      </SheetContent>
    </Sheet>
  )
}
