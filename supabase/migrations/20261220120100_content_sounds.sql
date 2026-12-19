-- New sounds (consolidation T25): the jazz ballad and the jazz waltz play the brushes kit, and the credits name the
-- three new sample sets (the Wurlitzer EP200 electric piano, CC BY 3.0, Greg Sullivan; the MS Basic organs, MIT,
-- MuseScore's GM SoundFont after FluidR3; the FluidR3 GM brush kit, MIT, Frank Wen). The rows are kept as they were
-- in private.content_rollback under the batch 't25-sounds' first; each moves only from the version it was read at,
-- and its version is recomputed from its body. Run after 20261220120000 (the style schema that takes `kit`).

insert into private.content_rollback (batch, kind, id, existed, item)
select 't25-sounds', kind, id, true, to_jsonb(content_items)
from public.content_items
where (kind = 'style' and id in ('jazz-ballad', 'jazz-waltz')) or (kind = 'document' and id = 'credits')
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = body || '{"kit":"brushes"}'::jsonb
where (kind, id, version) in (('style', 'jazz-ballad', '7a2dda3d13f98dd6'), ('style', 'jazz-waltz', '7845012741746990'));

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'style' and id in ('jazz-ballad', 'jazz-waltz') and body->>'kit' = 'brushes'
  and version in ('7a2dda3d13f98dd6', '7845012741746990');

update public.content_items
set body = jsonb_set(
  body,
  '{credits}',
  (
    select jsonb_agg(credit order by at)
    from (
      select credit, at::numeric as at
      from jsonb_array_elements(body->'credits') with ordinality as kept(credit, at)
      union all
      select credit, 8.1 + added.at / 10.0
      from jsonb_array_elements($credits$[
        {"name":"Wurlitzer EP200","by":"Greg Sullivan","for":{"en":"Electric piano samples","ru":"Сэмплы электропиано"},"licence":{"en":"CC BY 3.0","ru":"CC BY 3.0"}},
        {"name":"MuseScore General (MS Basic)","by":"Frank Wen (FluidR3), Michael Cowgill, S. Christian Collins","for":{"en":"Organ samples","ru":"Сэмплы органа"},"licence":{"en":"MIT","ru":"MIT"}},
        {"name":"FluidR3 GM","by":"Frank Wen","for":{"en":"Brushes kit samples","ru":"Сэмплы ударных со щётками"},"licence":{"en":"MIT","ru":"MIT"}}
      ]$credits$::jsonb) with ordinality as added(credit, at)
    ) as all_credits
  )
)
where kind = 'document' and id = 'credits' and version = '1f92e7f052f919cf';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'document' and id = 'credits' and version = '1f92e7f052f919cf'
  and body->'credits' @> '[{"name":"FluidR3 GM"}]'::jsonb;

do $$
begin
  if exists (
    select 1 from public.content_items
    where kind = 'style' and id in ('jazz-ballad', 'jazz-waltz') and body->>'kit' is distinct from 'brushes'
  ) or not exists (
    select 1 from public.content_items
    where kind = 'document' and id = 'credits' and jsonb_array_length(body->'credits') = 14
  ) then
    raise exception 'the brushes kit or the new sound credits did not land';
  end if;
end
$$;
