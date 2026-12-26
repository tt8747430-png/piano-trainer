-- The first examples a learner hears before seeing the notes: the two thirds in Intervals, C and Cm in Major and minor
-- chords, the two sixths in Interval quality and inversion. Each row changes only at the version it was read at.

do $$
begin
  if (select count(*) from public.content_items as item join public.content_sources as source using (kind, id)
      where item.kind = 'lesson' and ((item.id = 'intervals' and item.version = 'fc7fdeec1ca62007' and position('{% interval root="C" interval="m3" /%}' in source.source_md) > 0 and position('{% interval root="C" interval="M3" /%}' in source.source_md) > 0)
        or (item.id = 'called-to-play/major-and-minor-chords' and item.version = '41c0b4535be94880' and position('{% chord symbols=["C", "Cm"] apart=true /%}' in source.source_md) > 0)
        or (item.id = 'interval-quality' and item.version = 'ef93252f489fdca2' and position('{% interval root="C" interval="M6" /%}' in source.source_md) > 0 and position('{% interval root="C" interval="m6" /%}' in source.source_md) > 0))) <> 3 then
    raise exception 'a lesson changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'listen-first', kind, id, true, to_jsonb(content_items)
from public.content_items where kind = 'lesson' and id in ('intervals', 'called-to-play/major-and-minor-chords', 'interval-quality')
on conflict (batch, kind, id) do nothing;

update public.content_items set body = jsonb_set(jsonb_set(body, '{sections,0,blocks,1,listen}', 'true'), '{sections,0,blocks,2,listen}', 'true')
where kind = 'lesson' and id = 'intervals';
update public.content_sources set source_md = replace(replace(source_md, '{% interval root="C" interval="m3" /%}', '{% interval root="C" interval="m3" listen=true /%}'), '{% interval root="C" interval="M3" /%}', '{% interval root="C" interval="M3" listen=true /%}'), rev = rev + 1
where kind = 'lesson' and id = 'intervals';

update public.content_items set body = jsonb_set(body, '{sections,0,blocks,1,listen}', 'true')
where kind = 'lesson' and id = 'called-to-play/major-and-minor-chords';
update public.content_sources set source_md = replace(source_md, '{% chord symbols=["C", "Cm"] apart=true /%}', '{% chord symbols=["C", "Cm"] apart=true listen=true /%}'), rev = rev + 1
where kind = 'lesson' and id = 'called-to-play/major-and-minor-chords';

update public.content_items set body = jsonb_set(jsonb_set(body, '{sections,0,blocks,1,listen}', 'true'), '{sections,0,blocks,2,listen}', 'true')
where kind = 'lesson' and id = 'interval-quality';
update public.content_sources set source_md = replace(replace(source_md, '{% interval root="C" interval="M6" /%}', '{% interval root="C" interval="M6" listen=true /%}'), '{% interval root="C" interval="m6" /%}', '{% interval root="C" interval="m6" listen=true /%}'), rev = rev + 1
where kind = 'lesson' and id = 'interval-quality';

update public.content_items set version = left(md5(body::text), 16)
where kind = 'lesson' and id in ('intervals', 'called-to-play/major-and-minor-chords', 'interval-quality');

update public.content_catalogs as catalog set source_rev = source.rev
from public.content_sources as source
where source.kind = catalog.kind and source.id = catalog.id and source.kind = 'lesson' and source.id in ('intervals', 'called-to-play/major-and-minor-chords', 'interval-quality')
  and catalog.source_rev = source.rev - 1;
