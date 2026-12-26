-- Four studies are in minor keys; their source files name the relative major.
-- The rows change only at the version they were read at; private.content_rollback (batch 'minor-keys') keeps them as they
-- were.

do $$
begin
  if (select count(*) from public.content_items where kind = 'piece' and ((id = 'burgmuller-100-12' and version = '77b64b8922b7aa5d') or (id = 'czerny-840-4' and version = '2fc291a9294c5e7c') or (id = 'czerny-840-6' and version = '9094cad258a1d0ea') or (id = 'czerny-840-10' and version = '7e4baa4514b4d87b'))) <> 4 then
    raise exception 'a piece changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'minor-keys', kind, id, true, to_jsonb(content_items)
from public.content_items
where kind = 'piece' and id in ('burgmuller-100-12', 'czerny-840-4', 'czerny-840-6', 'czerny-840-10')
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = jsonb_set(body, '{flows,0,music,key}', $m$"Am"$m$::jsonb)
where kind = 'piece' and id = 'burgmuller-100-12';

update public.content_items
set body = jsonb_set(body, '{flows,0,music,key}', $m$"Gm"$m$::jsonb)
where kind = 'piece' and id = 'czerny-840-4';

update public.content_items
set body = jsonb_set(body, '{flows,0,music,key}', $m$"Am"$m$::jsonb)
where kind = 'piece' and id = 'czerny-840-6';

update public.content_items
set body = jsonb_set(body, '{flows,0,music,key}', $m$"Em"$m$::jsonb)
where kind = 'piece' and id = 'czerny-840-10';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'piece' and id in ('burgmuller-100-12', 'czerny-840-4', 'czerny-840-6', 'czerny-840-10');
