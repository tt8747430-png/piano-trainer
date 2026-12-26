-- BWV Anh. 120: the bar before each repeat sign holds two beats, which the pickup after it completes.
-- The rows change only at the version they were read at; private.content_rollback (batch 'minuet-short-bars') keeps them as they
-- were.

do $$
begin
  if (select count(*) from public.content_items where kind = 'piece' and ((id = 'bwv-anh-120' and version = '2f0d9be68227c5cf'))) <> 1 then
    raise exception 'a piece changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'minuet-short-bars', kind, id, true, to_jsonb(content_items)
from public.content_items
where kind = 'piece' and id in ('bwv-anh-120')
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = jsonb_set(body, '{flows,0,music,lines}', $m$["{verse} _@1 _ _ _", "_ _ _ _", "_ _ _ _", "_@2 :| |: _@1 _ _", "_ _ _ _", "_ _ _ _", "_ _ _ _", "_ _@2 :| Ferm"]$m$::jsonb)
where kind = 'piece' and id = 'bwv-anh-120';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'piece' and id in ('bwv-anh-120');
