insert into private.content_rollback (batch, kind, id, existed, item)
select 'ru-staff-word', kind, id, true, to_jsonb(content_items)
from public.content_items
where (kind, id) in (('lesson', 'playing-with-both-hands/two-notes-one-hand'), ('lesson', 'the-sustain-pedal/pedal-intro'), ('piece', 'silent'))
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = replace(body::text, 'На нотоносце', 'На нотном стане')::jsonb
where kind = 'lesson' and id = 'playing-with-both-hands/two-notes-one-hand' and version = '9bf61b59b6632178';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'lesson' and id = 'playing-with-both-hands/two-notes-one-hand' and body::text not like '%нотоносц%' and version = '9bf61b59b6632178';

update public.content_items
set body = replace(body::text, 'под басовым нотоносцем', 'под нижним нотным станом')::jsonb
where kind = 'lesson' and id = 'the-sustain-pedal/pedal-intro' and version = '40fbd312d67d6311';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'lesson' and id = 'the-sustain-pedal/pedal-intro' and body::text not like '%нотоносц%' and version = '40fbd312d67d6311';

update public.content_items
set body = replace(body::text, 'Хор на двух нотоносцах', 'Хор на двух нотных станах')::jsonb
where kind = 'piece' and id = 'silent' and version = '0315e3f37d343600';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'piece' and id = 'silent' and body::text not like '%нотоносц%' and version = '0315e3f37d343600';

do $$
declare
  left_over text;
begin
  select string_agg(kind || ':' || id, ', ') into left_over
  from public.content_items
  where body::text like '%нотоносц%';
  if left_over is not null then
    raise exception 'content still says нотоносец: %', left_over;
  end if;
end
$$;
