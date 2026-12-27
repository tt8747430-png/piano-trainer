-- The user guide names the metronome's sounds as the metronome does: Woodblock, Beep, Drum kit. The row changes only at
-- the version it was read at.

do $$
begin
  if not exists (select from public.content_items
      where kind = 'document' and id = 'guide' and version = '31b051aa7565f55f') then
    raise exception 'the guide changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'guide-metronome', kind, id, true, to_jsonb(content_items)
from public.content_items where kind = 'document' and id = 'guide'
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = replace(replace(body::text,
  'Choose clicks, beeps or a drum pattern, and the time signature.',
  'Choose the time signature and the sound: Woodblock, Beep or Drum kit.'),
  'Выберите щелчки, сигналы или ударные и размер.',
  'Выберите размер и звук: вудблок, сигнал или ударную установку.')::jsonb
where kind = 'document' and id = 'guide';

update public.content_items set version = left(md5(body::text), 16)
where kind = 'document' and id = 'guide';
